import { type Dirent, readdirSync, readFileSync, statSync } from 'node:fs'
import nodePath, { join } from 'node:path'
import { manifests, type PackageJson } from '../scanner/manifests.ts'
import type { BundleSizeResult, DepGraph, DepNode } from '../types.ts'

const MAX_DIR_DEPTH = 20

// Only shipped JavaScript counts toward a package's size: `.js` / `.mjs` /
// `.cjs` under `lib/`. Sourcemaps, `.d.ts` declarations and build reports
// (e.g. visualizer HTML) are never part of what a consumer bundles.
const JS_FILE = /\.[mc]?js$/

const readManifest = (node: DepNode): PackageJson | undefined => {
  const cached = manifests.get(node)
  if (cached) return cached
  try {
    return JSON.parse(readFileSync(join(node.path, 'package.json'), 'utf-8'))
  } catch {
    return undefined
  }
}

// `!`-negated package.json `files` entries, normalized to package-relative
// posix paths (`!lib/analysis`, `!./lib/**/*.map` …).
const fileExclusions = (pkg: PackageJson | undefined): string[] =>
  (Array.isArray(pkg?.files) ? pkg.files : [])
    .filter((f) => typeof f === 'string' && f.startsWith('!'))
    .map((f) => f.slice(1).replace(/^\.\//, '').replace(/\/+$/, ''))

const matchesGlob = (
  nodePath as { matchesGlob?: (path: string, pattern: string) => boolean }
).matchesGlob

// A path is excluded when it is the pattern, sits inside it (directory
// entries), or matches it as a glob (where `path.matchesGlob` exists).
const isExcluded = (rel: string, exclusions: string[]) =>
  exclusions.some(
    (pattern) =>
      rel === pattern ||
      rel.startsWith(`${pattern}/`) ||
      (matchesGlob?.(rel, pattern) ?? false),
  )

const dirSize = (
  dir: string,
  rel: string,
  exclusions: string[],
  depth = 0,
): number => {
  if (depth > MAX_DIR_DEPTH) return 0
  if (isExcluded(rel, exclusions)) return 0
  let entries: Dirent[]
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return 0
  }
  let total = 0
  for (const entry of entries) {
    // Symlinks are not followed: avoids cycles and double counting.
    if (entry.isSymbolicLink()) continue
    const fullPath = join(dir, entry.name)
    const entryRel = `${rel}/${entry.name}`
    if (entry.isDirectory()) {
      total += dirSize(fullPath, entryRel, exclusions, depth + 1)
    } else if (
      entry.isFile() &&
      JS_FILE.test(entry.name) &&
      !isExcluded(entryRel, exclusions)
    ) {
      try {
        total += statSync(fullPath).size
      } catch {
        // unreadable entry — skip, keep counting the rest
      }
    }
  }
  return total
}

export const analyzeBundleSize = (graph: DepGraph): BundleSizeResult => {
  const adj = new Map<string, string[]>()
  const nodePathMap = new Map<string, string>()

  for (const node of graph.nodes) {
    adj.set(node.name, [])
    nodePathMap.set(node.name, node.path)
  }
  for (const edge of graph.edges) {
    adj.get(edge.source)?.push(edge.target)
  }

  // Compute own shipped-JS size of lib/ for each package
  const ownSizes = new Map<string, number>()
  for (const node of graph.nodes) {
    ownSizes.set(
      node.name,
      dirSize(
        join(node.path, 'lib'),
        'lib',
        fileExclusions(readManifest(node)),
      ),
    )
  }

  // Transitive size (own + all reachable deps), counting each package once.
  // Iterative per-node traversal with only cached own sizes — correct with
  // cycles, no repeated filesystem reads.
  const transitiveSize = (start: string): number => {
    const visited = new Set<string>([start])
    const stack = [start]
    let total = 0
    while (stack.length > 0) {
      const name = stack.pop() as string
      total += ownSizes.get(name) ?? 0
      for (const dep of adj.get(name) ?? []) {
        if (!visited.has(dep)) {
          visited.add(dep)
          stack.push(dep)
        }
      }
    }
    return total
  }

  const sizeMap: BundleSizeResult['sizeMap'] = {}
  for (const node of graph.nodes) {
    sizeMap[node.name] = {
      libSize: ownSizes.get(node.name) ?? 0,
      transitiveSize: transitiveSize(node.name),
    }
  }

  return { sizeMap }
}
