import type { AnalysisData, DepType } from '../types.ts'

interface ReportJson {
  summary: {
    packages: number
    edges: number
    cycles: number
    maxDepth: number
  }
  cycles: { cycle: string[]; suggestion: string }[]
  highImpact: {
    name: string
    directDeps: number
    transitiveDependents: number
  }[]
  deepChains: { path: string[]; depth: number; suggestion: string }[]
  orphans: string[]
  depTypeDistribution: Record<DepType, number>
  versionDrift: {
    dependency: string
    kind: 'install' | 'peer'
    versions: Record<string, string[]>
    suggestion: string
  }[]
  bundleSize: { name: string; ownSize: number; transitiveSize: number }[]
  healthScores: { name: string; score: number; factors: string[] }[]
  hotspots: { name: string; commits: number; dependents: number }[]
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / k ** i).toFixed(1)} ${sizes[i]}`
}

export const buildReportData = (data: AnalysisData): ReportJson => {
  const {
    graph,
    cycles,
    impact,
    depth,
    bundleSize,
    versionDrift,
    healthScore,
    changeFrequency,
  } = data

  // Dep type distribution
  const depTypeDistribution: Record<DepType, number> = {
    dependencies: 0,
    devDependencies: 0,
    peerDependencies: 0,
  }
  for (const edge of graph.edges) {
    for (const t of edge.depTypes ?? [edge.depType]) depTypeDistribution[t]++
  }

  // Direct dep count per package
  const directDeps = new Map<string, number>()
  for (const edge of graph.edges) {
    directDeps.set(edge.source, (directDeps.get(edge.source) ?? 0) + 1)
  }

  // High impact packages (sorted by transitive dependents desc)
  const highImpact = Object.entries(impact.impactMap)
    .map(([name, dependents]) => ({
      name,
      directDeps: directDeps.get(name) ?? 0,
      transitiveDependents: dependents.length,
    }))
    .filter((p) => p.transitiveDependents > 0)
    .sort((a, b) => b.transitiveDependents - a.transitiveDependents)

  // Deep chains (packages with depth > 3)
  const deepChains = Object.entries(depth.depthMap)
    .filter(([, d]) => d > 3)
    .sort(([, a], [, b]) => b - a)
    .map(([name, d]) => ({
      path: [name],
      depth: d,
      suggestion:
        'Consider flattening by adding a direct dependency to reduce chain length.',
    }))

  // Orphans
  const hasDependent = new Set<string>()
  for (const edge of graph.edges) {
    hasDependent.add(edge.target)
  }
  const orphans = graph.nodes
    .filter((n) => !hasDependent.has(n.name))
    .map((n) => n.name)
    .sort()

  // Hotspots
  const hotspots = (changeFrequency?.hotspots ?? []).map((name) => ({
    name,
    commits: changeFrequency?.frequencyMap[name]?.commits ?? 0,
    dependents: (impact.impactMap[name] ?? []).length,
  }))

  return {
    summary: {
      packages: graph.nodes.length,
      edges: graph.edges.length,
      cycles: cycles.cycles.length,
      maxDepth: depth.maxDepth,
    },
    cycles: cycles.cycles.map((cycle) => ({
      cycle,
      suggestion:
        'Extract shared types/interfaces into a separate package to break this cycle.',
    })),
    highImpact,
    deepChains,
    orphans,
    depTypeDistribution,
    versionDrift: versionDrift.drifts.map((d) => ({
      ...d,
      suggestion:
        d.kind === 'peer'
          ? `Align the peer range of ${d.dependency} across packages.`
          : `Align all packages to the same version of ${d.dependency}.`,
    })),
    bundleSize: Object.entries(bundleSize.sizeMap)
      .map(([name, sizes]) => ({
        name,
        ownSize: sizes.libSize,
        transitiveSize: sizes.transitiveSize,
      }))
      .sort((a, b) => b.transitiveSize - a.transitiveSize),
    healthScores: Object.entries(healthScore.scores)
      .map(([name, scoreData]) => ({ name, ...scoreData }))
      .sort((a, b) => a.score - b.score),
    hotspots,
  }
}

/** Serialize an already-built report. Use this when you already hold a
 *  `ReportJson` (e.g. when also generating the markdown report from the
 *  same source) to avoid rebuilding the report data twice. */
export const serializeJsonReport = (report: ReportJson): string =>
  JSON.stringify(report, null, 2)

export const generateJsonReport = (data: AnalysisData): string =>
  serializeJsonReport(buildReportData(data))

const renderSummarySection = (
  report: ReportJson,
  criticalPath: string[],
): string[] => {
  const lines: string[] = []
  lines.push('## Summary')
  lines.push(
    `- ${report.summary.packages} packages, ${report.summary.edges} dependencies`,
  )
  if (report.summary.cycles > 0) {
    lines.push(
      `- ${report.summary.cycles} circular dependency cycle(s) detected`,
    )
  }
  lines.push(`- Max dependency depth: ${report.summary.maxDepth}`)
  if (criticalPath.length > 0) {
    lines.push(`- Critical path: ${criticalPath.join(' -> ')}`)
  }
  lines.push('')
  return lines
}

const renderCyclesSection = (report: ReportJson): string[] => {
  if (report.cycles.length === 0) return []
  const lines: string[] = []
  lines.push('## Circular Dependencies')
  for (const c of report.cycles) {
    lines.push(`1. \`${c.cycle.join('` -> `')}\` -> \`${c.cycle[0]}\``)
    lines.push(`   **Suggestion:** ${c.suggestion}`)
  }
  lines.push('')
  return lines
}

const renderHighImpactSection = (report: ReportJson): string[] => {
  if (report.highImpact.length === 0) return []
  const lines: string[] = []
  lines.push('## High-Impact Packages')
  lines.push('| Package | Direct deps | Transitive dependents |')
  lines.push('| --- | --- | --- |')
  for (const p of report.highImpact.slice(0, 15)) {
    lines.push(`| ${p.name} | ${p.directDeps} | ${p.transitiveDependents} |`)
  }
  lines.push('')
  return lines
}

const renderDeepChainsSection = (report: ReportJson): string[] => {
  if (report.deepChains.length === 0) return []
  const lines: string[] = []
  lines.push('## Deeply Nested Chains')
  for (const c of report.deepChains) {
    lines.push(`- Depth ${c.depth}: ${c.path.join(' -> ')}`)
    lines.push(`  **Suggestion:** ${c.suggestion}`)
  }
  lines.push('')
  return lines
}

const renderDistributionSection = (report: ReportJson): string[] => {
  const lines: string[] = []
  lines.push('## Dependency Type Distribution')
  lines.push(`- Production: ${report.depTypeDistribution.dependencies} edges`)
  lines.push(`- Peer: ${report.depTypeDistribution.peerDependencies} edges`)
  lines.push(`- Dev: ${report.depTypeDistribution.devDependencies} edges`)
  lines.push('')
  return lines
}

const renderOrphansSection = (report: ReportJson): string[] => {
  if (report.orphans.length === 0) return []
  const lines: string[] = []
  lines.push('## Packages With No Dependents')
  for (const o of report.orphans) {
    lines.push(`- ${o}`)
  }
  lines.push('')
  return lines
}

const renderVersionDriftSection = (report: ReportJson): string[] => {
  if (report.versionDrift.length === 0) return []
  const lines: string[] = []
  lines.push('## Version Drift')
  lines.push('| Dependency | Versions | Packages |')
  lines.push('| --- | --- | --- |')
  for (const d of report.versionDrift) {
    const versions = Object.keys(d.versions).join(', ')
    const packages = Object.entries(d.versions)
      .map(([v, pkgs]) => pkgs.map((p) => `${p} (${v})`).join(', '))
      .join(', ')
    const dependency =
      d.kind === 'peer' ? `${d.dependency} (peer)` : d.dependency
    lines.push(`| ${dependency} | ${versions} | ${packages} |`)
  }
  lines.push('')
  return lines
}

const renderBundleSizeSection = (report: ReportJson): string[] => {
  if (!report.bundleSize.some((entry) => entry.ownSize > 0)) return []
  const lines: string[] = []
  lines.push('## Bundle Size')
  lines.push('| Package | Own size | Transitive size |')
  lines.push('| --- | --- | --- |')
  for (const b of report.bundleSize.filter((item) => item.ownSize > 0)) {
    lines.push(
      `| ${b.name} | ${formatBytes(b.ownSize)} | ${formatBytes(b.transitiveSize)} |`,
    )
  }
  lines.push('')
  return lines
}

const renderHealthScoresSection = (report: ReportJson): string[] => {
  const lines: string[] = []
  lines.push('## Health Scores')
  lines.push('| Package | Score | Issues |')
  lines.push('| --- | --- | --- |')
  for (const h of report.healthScores) {
    lines.push(`| ${h.name} | ${h.score} | ${h.factors.join(', ')} |`)
  }
  lines.push('')
  return lines
}

const renderHotspotsSection = (report: ReportJson): string[] => {
  if (report.hotspots.length === 0) return []
  const lines: string[] = []
  lines.push('## Change Frequency Hotspots')
  for (const h of report.hotspots) {
    lines.push(
      `- **${h.name}**: ${h.commits} commits in 90 days, ${h.dependents} transitive dependents`,
    )
    lines.push(
      '  **Risk:** Frequently changing a high-impact package increases breakage risk.',
    )
  }
  lines.push('')
  return lines
}

/** Format an already-built report as markdown. Pair with `buildReportData`
 *  + `serializeJsonReport` when emitting both formats so the report data
 *  structure is built exactly once. */
export const formatMarkdownReport = (
  report: ReportJson,
  criticalPath: string[],
): string => {
  const sections = [
    '# Atlas — Dependency Analysis Report',
    '',
    ...renderSummarySection(report, criticalPath),
    ...renderCyclesSection(report),
    ...renderHighImpactSection(report),
    ...renderDeepChainsSection(report),
    ...renderDistributionSection(report),
    ...renderOrphansSection(report),
    ...renderVersionDriftSection(report),
    ...renderBundleSizeSection(report),
    ...renderHealthScoresSection(report),
    ...renderHotspotsSection(report),
  ]

  return sections.join('\n')
}

export const generateMarkdownReport = (data: AnalysisData): string =>
  formatMarkdownReport(buildReportData(data), data.depth.criticalPath)
