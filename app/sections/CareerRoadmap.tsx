'use client'

import { Loader2, CheckCircle2, BookOpen, ArrowRight, RefreshCw, Lightbulb, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Phase {
  phase_number?: number
  phase_title?: string
  timeframe?: string
  description?: string
  milestones?: string[]
  actions?: string[]
  resources?: string[]
}

interface RoadmapData {
  roadmap_title?: string
  current_position?: string
  target_position?: string
  estimated_total_duration?: string
  phases?: Phase[]
  key_advice?: string
}

interface CareerRoadmapProps {
  data: RoadmapData | null
  loading: boolean
  error: string | null
  onGenerate: () => void
  hasProfile: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-3/4" />
        <div className="flex gap-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-24" />
        </div>
      </div>
      {[1, 2, 3].map((n) => (
        <div key={n} className="flex gap-4">
          <div className="flex flex-col items-center">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-20 w-0.5 mt-2" />
          </div>
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function CareerRoadmap({ data, loading, error, onGenerate, hasProfile }: CareerRoadmapProps) {
  if (!data && !loading && !error) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Career Roadmap</h2>
          <p className="text-muted-foreground mt-1">Generate a personalized career progression plan.</p>
        </div>
        <Card className="glass-card border-0 shadow-md">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 flex items-center justify-center mb-4">
              <BookOpen className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Ready to map your career journey?</h3>
            <p className="text-sm text-muted-foreground text-center max-w-md mb-6">Based on your profile, we will create a detailed phase-by-phase roadmap to reach your target role.</p>
            <Button onClick={onGenerate} disabled={!hasProfile || loading} className="gap-2">
              Generate Roadmap <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Career Roadmap</h2>
          <p className="text-muted-foreground mt-1">Your personalized career progression plan.</p>
        </div>
        <Button variant="outline" onClick={onGenerate} disabled={loading} className="gap-2 shrink-0">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Regenerate
        </Button>
      </div>

      {loading && <LoadingSkeleton />}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-sm text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {data && !loading && (
        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="space-y-6 pr-4">
            <Card className="glass-card border-0 shadow-md">
              <CardContent className="p-5">
                <h3 className="text-xl font-semibold mb-3">{data.roadmap_title ?? 'Career Roadmap'}</h3>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="secondary" className="text-sm py-1 px-3">{data.current_position ?? 'Current'}</Badge>
                  <span className="flex items-center text-muted-foreground"><ArrowRight className="h-4 w-4" /></span>
                  <Badge className="text-sm py-1 px-3">{data.target_position ?? 'Target'}</Badge>
                  {data.estimated_total_duration && (
                    <Badge variant="outline" className="text-sm py-1 px-3 gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {data.estimated_total_duration}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="relative">
              {Array.isArray(data.phases) && data.phases.map((phase, idx) => (
                <div key={idx} className="flex gap-4 mb-6 last:mb-0">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">
                      {phase.phase_number ?? idx + 1}
                    </div>
                    {idx < (data.phases?.length ?? 0) - 1 && (
                      <div className="w-0.5 flex-1 bg-border mt-2 min-h-[20px]" />
                    )}
                  </div>
                  <Card className="flex-1 glass-card border-0 shadow-sm">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{phase.phase_title ?? `Phase ${phase.phase_number ?? idx + 1}`}</CardTitle>
                        {phase.timeframe && <Badge variant="outline" className="text-xs shrink-0">{phase.timeframe}</Badge>}
                      </div>
                      {phase.description && <CardDescription className="leading-relaxed-custom">{phase.description}</CardDescription>}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {Array.isArray(phase.milestones) && phase.milestones.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Milestones</p>
                          <ul className="space-y-1.5">
                            {phase.milestones.map((m, mi) => (
                              <li key={mi} className="flex items-start gap-2 text-sm">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(phase.actions) && phase.actions.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Actions</p>
                          <ol className="space-y-1.5">
                            {phase.actions.map((a, ai) => (
                              <li key={ai} className="flex items-start gap-2 text-sm">
                                <span className="w-5 h-5 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-xs font-medium shrink-0 mt-0.5">{ai + 1}</span>
                                <span>{a}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                      {Array.isArray(phase.resources) && phase.resources.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Resources</p>
                          <ul className="space-y-1">
                            {phase.resources.map((r, ri) => (
                              <li key={ri} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <BookOpen className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>

            {data.key_advice && (
              <Card className="border-amber-200 bg-amber-50/60">
                <CardContent className="p-5 flex gap-3">
                  <Lightbulb className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm text-amber-900 mb-1">Key Advice</p>
                    <div className="text-sm text-amber-800">{renderMarkdown(data.key_advice)}</div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
