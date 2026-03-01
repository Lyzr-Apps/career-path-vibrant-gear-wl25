'use client'

import { useState, useRef, useEffect } from 'react'
import { Loader2, Send, MessageSquare, ArrowRight, RotateCcw, CheckCircle2, AlertCircle, Lightbulb, Award } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'

interface ChatMessage {
  role: 'user' | 'agent'
  content: string
}

interface Feedback {
  communication_score?: number
  technical_depth_score?: number
  problem_solving_score?: number
  overall_score?: number
  strengths?: string[]
  areas_for_improvement?: string[]
  actionable_tips?: string[]
  summary?: string
}

interface MockInterviewProps {
  targetRole: string
  loading: boolean
  onSendMessage: (message: string, history: ChatMessage[], sessionId: string) => Promise<{ message?: string; feedback?: Feedback | string | null; question_number?: number; total_questions?: number; message_type?: string } | null>
}

function parseFeedback(raw: unknown): Feedback | null {
  if (!raw) return null
  if (typeof raw === 'object' && raw !== null) return raw as Feedback
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      return parsed as Feedback
    } catch {
      return null
    }
  }
  return null
}

function ScoreChip({ label, score }: { label: string; score?: number }) {
  const s = score ?? 0
  const color = s >= 8 ? 'text-emerald-700 bg-emerald-100' : s >= 6 ? 'text-amber-700 bg-amber-100' : 'text-red-700 bg-red-100'
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${color}`}>
      <span className="text-sm font-medium">{label}</span>
      <span className="text-lg font-bold">{s}/10</span>
    </div>
  )
}

export default function MockInterview({ targetRole, loading, onSendMessage }: MockInterviewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputVal, setInputVal] = useState('')
  const [sessionId] = useState(() => Date.now().toString())
  const [started, setStarted] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [questionNum, setQuestionNum] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [isFinishing, setIsFinishing] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleStart = async () => {
    setStarted(true)
    setMessages([])
    setFeedback(null)
    setIsFinishing(false)
    const startMsg = `I want to practice a mock interview for the role of ${targetRole}. Please start the interview by introducing yourself as the interviewer and asking the first question.`
    const result = await onSendMessage(startMsg, [], sessionId)
    if (result?.message) {
      setMessages([{ role: 'agent', content: result.message }])
      setQuestionNum(result.question_number ?? 1)
      setTotalQuestions(result.total_questions ?? 6)
    }
  }

  const handleSend = async () => {
    if (!inputVal.trim() || loading) return
    const userMsg = inputVal.trim()
    setInputVal('')
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userMsg }]
    setMessages(newMessages)

    const historyStr = newMessages.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`).join('\n\n')
    const fullMessage = `Interview conversation so far:\n${historyStr}\n\nPlease continue the interview with the next question or respond to the candidate's answer.`
    const result = await onSendMessage(fullMessage, newMessages, sessionId)
    if (result?.message) {
      setMessages(prev => [...prev, { role: 'agent', content: result.message ?? '' }])
      setQuestionNum(result.question_number ?? questionNum + 1)
      if (result.total_questions) setTotalQuestions(result.total_questions)
      const fb = parseFeedback(result.feedback)
      if (fb && fb.overall_score) {
        setFeedback(fb)
      }
    }
  }

  const handleFinish = async () => {
    setIsFinishing(true)
    const historyStr = messages.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`).join('\n\n')
    const finishMsg = `Please finish the interview and provide your structured feedback based on our conversation. Here is the full conversation:\n\n${historyStr}\n\nPlease provide structured feedback with: communication_score (1-10), technical_depth_score (1-10), problem_solving_score (1-10), overall_score (1-10), strengths (array of strings), areas_for_improvement (array of strings), actionable_tips (array of strings), and summary.`
    const result = await onSendMessage(finishMsg, messages, sessionId)
    if (result?.message) {
      setMessages(prev => [...prev, { role: 'agent', content: result.message ?? '' }])
    }
    const fb = parseFeedback(result?.feedback)
    if (fb) {
      setFeedback(fb)
    }
    setIsFinishing(false)
  }

  const handleNewSession = () => {
    setMessages([])
    setStarted(false)
    setFeedback(null)
    setQuestionNum(0)
    setTotalQuestions(0)
    setIsFinishing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!started) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Mock Interview</h2>
          <p className="text-muted-foreground mt-1">Practice your interview skills with AI-powered feedback.</p>
        </div>
        <Card className="glass-card border-0 shadow-md">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 flex items-center justify-center mb-4">
              <MessageSquare className="h-8 w-8 text-violet-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Ready to practice?</h3>
            <p className="text-sm text-muted-foreground text-center max-w-md mb-2">
              You will have a realistic interview conversation for the <strong>{targetRole || 'your target'}</strong> role.
            </p>
            <p className="text-xs text-muted-foreground text-center max-w-md mb-6">After 3+ exchanges, you can finish to receive detailed feedback.</p>
            <Button onClick={handleStart} disabled={loading} className="gap-2">
              Start Interview <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex gap-4 h-[calc(100vh-140px)]">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Mock Interview</h2>
            <p className="text-xs text-muted-foreground">Target role: {targetRole || 'Not specified'}</p>
          </div>
          <div className="flex items-center gap-3">
            {totalQuestions > 0 && (
              <Badge variant="outline" className="text-xs">Q{questionNum}/{totalQuestions}</Badge>
            )}
            {messages.filter(m => m.role === 'user').length >= 3 && !feedback && (
              <Button variant="outline" size="sm" onClick={handleFinish} disabled={loading || isFinishing} className="gap-1">
                {isFinishing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Award className="h-3 w-3" />}
                Finish Interview
              </Button>
            )}
          </div>
        </div>

        <Card className="flex-1 flex flex-col glass-card border-0 shadow-md overflow-hidden">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-accent text-accent-foreground rounded-bl-md'}`}>
                  {msg.content.split('\n').map((line, li) => (
                    <p key={li} className={li > 0 ? 'mt-2' : ''}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-accent rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {!feedback && (
            <div className="p-3 border-t border-border">
              <div className="flex gap-2">
                <Input
                  placeholder="Type your answer..."
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  className="flex-1"
                />
                <Button size="icon" onClick={handleSend} disabled={!inputVal.trim() || loading}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {feedback && (
        <div className="w-80 shrink-0">
          <Card className="glass-card border-0 shadow-md h-full overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                Interview Feedback
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 overflow-y-auto max-h-[calc(100vh-280px)]">
              <div className="grid grid-cols-2 gap-2">
                <ScoreChip label="Communication" score={feedback.communication_score} />
                <ScoreChip label="Technical" score={feedback.technical_depth_score} />
                <ScoreChip label="Problem-Solving" score={feedback.problem_solving_score} />
                <ScoreChip label="Overall" score={feedback.overall_score} />
              </div>

              <Separator />

              {Array.isArray(feedback.strengths) && feedback.strengths.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Strengths</p>
                  <ul className="space-y-1.5">
                    {feedback.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(feedback.areas_for_improvement) && feedback.areas_for_improvement.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Areas to Improve</p>
                  <ul className="space-y-1.5">
                    {feedback.areas_for_improvement.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(feedback.actionable_tips) && feedback.actionable_tips.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tips</p>
                  <ul className="space-y-1.5">
                    {feedback.actionable_tips.map((t, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {feedback.summary && (
                <div>
                  <Separator className="mb-3" />
                  <p className="text-sm text-muted-foreground leading-relaxed">{feedback.summary}</p>
                </div>
              )}

              <Button onClick={handleNewSession} variant="outline" className="w-full gap-2">
                <RotateCcw className="h-4 w-4" /> New Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
