'use client'

import { useState } from 'react'
import { Loader2, Target, ArrowRight, RefreshCw, CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'

interface SkillGap {
  skill_name?: string
  priority?: string
  current_level?: string
  required_level?: string
  importance_reason?: string
  resources?: string[]
}

interface SkillGapData {
  analysis_title?: string
  current_role?: string
  target_role?: string
  total_gaps?: number
  high_priority_count?: number
  medium_priority_count?: number
  low_priority_count?: number
  skill_gaps?: SkillGap[]
  existing_strengths?: string[]
  summary?: string
}

interface SkillGapAnalysisProps {
  data: SkillGapData | null
  loading: boolean
  error: string | null
  onAnalyze: () => void
  hasProfile: boolean
}

function levelToPercent(level?: string): number {
  if (!level) return 0
  const lower = level.toLowerCase()
  if (lower.includes('expert') || lower.includes('advanced')) return 90
  if (lower.includes('proficient') || lower.includes('intermediate')) return 60
  if (lower.includes('basic') || lower.includes('beginner')) return 30
  if (lower.includes('none') || lower.includes('no experience')) return 5
  return 40
}

function priorityColor(priority?: string): string {
  if (!priority) return 'bg-gray-100 text-gray-700'
  const lower = priority.toLowerCase()
  if (lower === 'high') return 'bg-red-100 text-red-700 border-red-200'
  if (lower === 'medium') return 'bg-amber-100 text-amber-700 border-amber-200'
  if (lower === 'low') return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  return 'bg-gray-100 text-gray-700'
}

function prioritySort(a: SkillGap, b: SkillGap): number {
  const order: Record<string, number> = { high: 0, medium: 1, low: 2 }
  const aPri = order[(a.priority ?? '').toLowerCase()] ?? 3
  const bPri = order[(b.priority ?? '').toLowerCase()] ?? 3
  return aPri - bPri
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-20 flex-1 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

export default function SkillGapAnalysis({ data, loading, error, onAnalyze, hasProfile }: SkillGapAnalysisProps) {
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')

  if (!data && !loading && !error) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Skill Gap Analysis</h2>
          <p className="text-muted-foreground mt-1">Identify the skills you need to develop.</p>
        </div>
        <Card className="glass-card border-0 shadow-md">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 flex items-center justify-center mb-4">
              <Target className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Discover your skill gaps</h3>
            <p className="text-sm text-muted-foreground text-center max-w-md mb-6">We will analyze your current skills against your target role requirements and prioritize what to learn next.</p>
            <Button onClick={onAnalyze} disabled={!hasProfile || loading} className="gap-2">
              Analyze Gaps <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const gaps = Array.isArray(data?.skill_gaps) ? [...data.skill_gaps].sort(prioritySort) : []
  const filteredGaps = filter === 'all' ? gaps : gaps.filter(g => (g.priority ?? '').toLowerCase() === filter)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Skill Gap Analysis</h2>
          <p className="text-muted-foreground mt-1">{data?.analysis_title ?? 'Skills assessment for your target role.'}</p>
        </div>
        <Button variant="outline" onClick={onAnalyze} disabled={loading} className="gap-2 shrink-0">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Re-analyze
        </Button>
      </div>

      {loading && <LoadingSkeleton />}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4"><p className="text-sm text-red-700">{error}</p></CardContent>
        </Card>
      )}

      {data && !loading && (
        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="space-y-6 pr-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="glass-card border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{data.total_gaps ?? gaps.length}</p>
                  <p className="text-xs text-muted-foreground">Total Gaps</p>
                </CardContent>
              </Card>
              <Card className="border-red-100 bg-red-50/50">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-red-700">{data.high_priority_count ?? 0}</p>
                  <p className="text-xs text-red-600">High Priority</p>
                </CardContent>
              </Card>
              <Card className="border-amber-100 bg-amber-50/50">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-amber-700">{data.medium_priority_count ?? 0}</p>
                  <p className="text-xs text-amber-600">Medium Priority</p>
                </CardContent>
              </Card>
              <Card className="border-emerald-100 bg-emerald-50/50">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-emerald-700">{data.low_priority_count ?? 0}</p>
                  <p className="text-xs text-emerald-600">Low Priority</p>
                </CardContent>
              </Card>
            </div>

            <div className="flex gap-2">
              {(['all', 'high', 'medium', 'low'] as const).map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="capitalize"
                >
                  {f === 'all' ? `All (${gaps.length})` : `${f} (${gaps.filter(g => (g.priority ?? '').toLowerCase() === f).length})`}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGaps.map((gap, idx) => (
                <Card key={idx} className="glass-card border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm">{gap.skill_name ?? 'Unknown Skill'}</h4>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${priorityColor(gap.priority)}`}>
                        {gap.priority ?? 'N/A'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Current: {gap.current_level ?? 'N/A'}</span>
                          <span>Required: {gap.required_level ?? 'N/A'}</span>
                        </div>
                        <div className="relative">
                          <Progress value={levelToPercent(gap.required_level)} className="h-2 bg-muted" />
                          <div
                            className="absolute top-0 left-0 h-2 rounded-full bg-primary/40"
                            style={{ width: `${levelToPercent(gap.current_level)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    {gap.importance_reason && (
                      <p className="text-xs text-muted-foreground leading-relaxed">{gap.importance_reason}</p>
                    )}
                    {Array.isArray(gap.resources) && gap.resources.length > 0 && (
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Resources</p>
                        <ul className="space-y-0.5">
                          {gap.resources.map((r, ri) => (
                            <li key={ri} className="text-xs text-muted-foreground flex items-start gap-1.5">
                              <Info className="h-3 w-3 mt-0.5 shrink-0" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredGaps.length === 0 && !loading && (
              <p className="text-sm text-muted-foreground text-center py-8">No skill gaps found for this filter.</p>
            )}

            {Array.isArray(data.existing_strengths) && data.existing_strengths.length > 0 && (
              <Card className="border-emerald-200 bg-emerald-50/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Existing Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {data.existing_strengths.map((s, si) => (
                      <Badge key={si} variant="secondary" className="bg-emerald-100 text-emerald-700 border-emerald-200">{s}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.summary && (
              <Card className="glass-card border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground leading-relaxed">{renderMarkdown(data.summary)}</div>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
