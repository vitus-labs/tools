import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { manifests } from '../scanner/manifests.ts'
import type { DepGraph, VersionDriftResult } from '../types.ts'

type DriftKind = VersionDriftResult['drifts'][number]['kind']

// Only like-for-like specs are compared. `dependencies` / `devDependencies`
// are what actually gets installed, so they're one class; `peerDependencies`
// are compatibility ranges that are intentionally broader than any install
// pin (a package's own `^11.14.0` dev pin vs its `>= 11` peer range is not
// drift), so peer ranges are only compared with other packages' peer ranges.
const DEP_FIELDS: readonly (readonly [string, DriftKind])[] = [
  ['dependencies', 'install'],
  ['devDependencies', 'install'],
  ['peerDependencies', 'peer'],
]

type VersionMap = Map<DriftKind, Map<string, Map<string, string[]>>>

const readPkg = (
  path: string,
): Record<string, Record<string, string> | undefined> | null => {
  try {
    return JSON.parse(readFileSync(join(path, 'package.json'), 'utf-8'))
  } catch {
    return null
  }
}

const collectDepsFromPkg = (
  pkg: Record<string, Record<string, string> | undefined>,
  nodeName: string,
  nodeNames: Set<string>,
  versionMap: VersionMap,
) => {
  for (const [field, kind] of DEP_FIELDS) {
    const deps = pkg[field]
    if (!deps) continue

    for (const [depName, version] of Object.entries(deps)) {
      if (nodeNames.has(depName)) continue
      recordVersion(versionMap, kind, depName, version, nodeName)
    }
  }
}

const recordVersion = (
  versionMap: VersionMap,
  kind: DriftKind,
  depName: string,
  version: string,
  nodeName: string,
) => {
  if (!versionMap.has(kind)) versionMap.set(kind, new Map())
  const byDep = versionMap.get(kind) as Map<string, Map<string, string[]>>
  if (!byDep.has(depName)) byDep.set(depName, new Map())
  const versions = byDep.get(depName) as Map<string, string[]>
  if (!versions.has(version)) versions.set(version, [])
  const packages = versions.get(version) as string[]
  // a package listing the same spec in both dependencies and devDependencies
  // is one occurrence, not two
  if (!packages.includes(nodeName)) packages.push(nodeName)
}

const buildDrifts = (versionMap: VersionMap): VersionDriftResult['drifts'] => {
  const drifts: VersionDriftResult['drifts'] = []

  for (const [kind, byDep] of versionMap) {
    for (const [dependency, versions] of byDep) {
      if (versions.size <= 1) continue

      const versionRecord: Record<string, string[]> = {}
      for (const [version, packages] of versions) {
        versionRecord[version] = packages.sort()
      }
      drifts.push({ dependency, kind, versions: versionRecord })
    }
  }

  drifts.sort(
    (a, b) =>
      a.dependency.localeCompare(b.dependency) || a.kind.localeCompare(b.kind),
  )
  return drifts
}

export const detectVersionDrift = (graph: DepGraph): VersionDriftResult => {
  const versionMap: VersionMap = new Map()
  const nodeNames = new Set(graph.nodes.map((n) => n.name))

  for (const node of graph.nodes) {
    const pkg =
      (manifests.get(node) as Parameters<typeof collectDepsFromPkg>[0]) ??
      readPkg(node.path)
    if (!pkg) continue
    collectDepsFromPkg(pkg, node.name, nodeNames, versionMap)
  }

  const drifts = buildDrifts(versionMap)

  return { drifts, hasDrifts: drifts.length > 0 }
}
