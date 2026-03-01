'use client'

import { useState, useEffect } from 'react'
import { X, Plus, CheckCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

interface CareerProfile {
  currentRole: string
  yearsExperience: number
  skills: string[]
  targetRole: string
  careerGoals: string
  industryFocus: string
}

interface ProfileSetupProps {
  profile: CareerProfile | null
  onSave: (profile: CareerProfile) => void
}

const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Consulting', 'Education', 'Manufacturing', 'Retail', 'Media', 'Government', 'Energy', 'Other']

const EMPTY_PROFILE: CareerProfile = {
  currentRole: '',
  yearsExperience: 0,
  skills: [],
  targetRole: '',
  careerGoals: '',
  industryFocus: '',
}

export default function ProfileSetup({ profile, onSave }: ProfileSetupProps) {
  const [form, setForm] = useState<CareerProfile>(profile ?? EMPTY_PROFILE)
  const [skillInput, setSkillInput] = useState('')
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (profile) {
      setForm(profile)
    }
  }, [profile])

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (trimmed && !form.skills.includes(trimmed)) {
      setForm(prev => ({ ...prev, skills: [...prev.skills, trimmed] }))
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => {
    setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSkill()
    }
  }

  const handleSave = () => {
    if (!form.currentRole.trim()) {
      setStatus('error')
      setErrorMsg('Current role is required.')
      return
    }
    if (!form.targetRole.trim()) {
      setStatus('error')
      setErrorMsg('Target role is required.')
      return
    }
    if (form.skills.length === 0) {
      setStatus('error')
      setErrorMsg('Please add at least one skill.')
      return
    }
    setStatus('saved')
    setErrorMsg('')
    onSave(form)
    setTimeout(() => setStatus('idle'), 3000)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Career Profile</h2>
        <p className="text-muted-foreground mt-1">Tell us about your current position and career aspirations.</p>
      </div>

      <Card className="glass-card border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Current Position</CardTitle>
          <CardDescription>Where are you in your career right now?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentRole">Current Role *</Label>
            <Input
              id="currentRole"
              placeholder="e.g. Senior Software Engineer"
              value={form.currentRole}
              onChange={(e) => setForm(prev => ({ ...prev, currentRole: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="yearsExp">Years of Experience</Label>
            <Input
              id="yearsExp"
              type="number"
              min={0}
              max={50}
              placeholder="0"
              value={form.yearsExperience || ''}
              onChange={(e) => setForm(prev => ({ ...prev, yearsExperience: parseInt(e.target.value) || 0 }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Skills & Experience</CardTitle>
          <CardDescription>Add your technical and professional skills. Press Enter to add.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Type a skill and press Enter..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1"
            />
            <Button variant="outline" size="icon" onClick={addSkill} type="button">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[40px]">
            {Array.isArray(form.skills) && form.skills.length > 0 ? (
              form.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="gap-1 pl-2.5 pr-1.5 py-1 text-sm">
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="ml-1 hover:bg-accent rounded-full p-0.5 transition-colors">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No skills added yet. Start typing above.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Career Goals</CardTitle>
          <CardDescription>What role and career path are you aiming for?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="targetRole">Target Role *</Label>
            <Input
              id="targetRole"
              placeholder="e.g. Engineering Manager"
              value={form.targetRole}
              onChange={(e) => setForm(prev => ({ ...prev, targetRole: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goals">Career Goals</Label>
            <Textarea
              id="goals"
              placeholder="Describe your career aspirations..."
              rows={4}
              value={form.careerGoals}
              onChange={(e) => setForm(prev => ({ ...prev, careerGoals: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Industry Focus</Label>
            <Select value={form.industryFocus} onValueChange={(val) => setForm(prev => ({ ...prev, industryFocus: val }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select industry..." />
              </SelectTrigger>
              <SelectContent>
                {INDUSTRIES.map((ind) => (
                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {status === 'saved' && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm text-emerald-700 font-medium">Profile saved successfully!</p>
        </div>
      )}
      {status === 'error' && errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
          <p className="text-sm text-red-700 font-medium">{errorMsg}</p>
        </div>
      )}

      <Button onClick={handleSave} className="w-full" size="lg">
        Save Profile
      </Button>
    </div>
  )
}
