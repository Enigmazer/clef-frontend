import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen, Lock, Users, ClipboardList, Hash,
  FileText, UserCheck, ArrowRight, CheckCircle2,
  ChevronRight, UploadCloud, Sparkles
} from 'lucide-react'
import { refresh } from '../api/auth'
import { getMe } from '../api/users'
import { useAuth } from '../context/AuthContext'
import PublicPageNav from '../components/PublicPageNav'
import PublicFooter from '../components/PublicFooter'

function DashboardMockup() {
  return (
    <div className="relative w-full max-w-4xl mx-auto mt-12 px-2 md:px-0">
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-green-500/10 dark:bg-green-500/5 blur-3xl rounded-3xl -z-10" />
      
      {/* Browser Shell */}
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 overflow-hidden transition-all duration-300 shadow-none hover:shadow-2xl hover:shadow-green-500/10 dark:hover:shadow-green-500/5">
        {/* Browser Top Bar */}
        <div className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3.5 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800" />
            <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800" />
            <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          </div>
          <div className="flex-1 mx-4 bg-zinc-100 dark:bg-zinc-900 rounded-lg h-6 text-xs text-zinc-400 dark:text-zinc-500 flex items-center justify-center px-4 max-w-md mx-auto select-none border border-zinc-200/50 dark:border-zinc-800/50">
            clefapp.vercel.app/dashboard
          </div>
        </div>
        
        {/* Mock App Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 h-[420px] divide-y md:divide-y-0 md:divide-x divide-zinc-200 dark:divide-zinc-800">
          {/* Mock Sidebar */}
          <div className="p-4 space-y-6 hidden md:block bg-zinc-50/50 dark:bg-zinc-900/30">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-2">Teaching</div>
              <div className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 px-3 py-2 rounded-lg">
                <BookOpen size={16} />
                <span>CS301: Advanced Java</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 px-3 py-2 rounded-lg cursor-pointer transition-all">
                <BookOpen size={16} />
                <span>CS202: Data Structures</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-2">Enrolled</div>
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 px-3 py-2 rounded-lg cursor-pointer transition-all">
                <BookOpen size={16} />
                <span>SWE401: Software Architecture</span>
              </div>
            </div>
          </div>

          {/* Main Course Content */}
          <div className="col-span-3 p-6 space-y-6 overflow-y-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800/50 pb-4">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Advanced Java Programming</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">24 students active</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-mono px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700">
                  CODE: A3F9KL
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {/* Unit Header */}
              <div className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Unit 1: Spring Framework & Architecture</div>
              
              {/* Active Topic Card */}
              <div className="bg-white dark:bg-zinc-900 border border-green-200 dark:border-green-800/50 rounded-xl p-4 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 bottom-0 left-0 w-1 bg-green-500" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">Spring Boot Dependency Injection</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Active Topic — students are currently synced here</p>
                    </div>
                  </div>
                  <span className="text-xs bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 font-medium px-2 py-0.5 rounded-full">
                    Current
                  </span>
                </div>
              </div>

              {/* Inactive Topic Cards */}
              <div className="bg-zinc-50/50 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-zinc-800/50 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <div>
                    <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">JPA & Hibernate Basics</h4>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Next topic in curriculum</p>
                  </div>
                </div>
                <button className="text-xs bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-medium px-3 py-1.5 rounded-lg transition-all">
                  Next
                </button>
              </div>

              <div className="bg-zinc-50/50 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-zinc-800/50 rounded-xl p-4 flex items-center justify-between opacity-60">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <div>
                    <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Building REST APIs</h4>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Topic 3 of 6</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const { isLoading, isAuthenticated, refreshUser } = useAuth()
  
  // Interactive states for Bento Grid components
  const [activeRole, setActiveRole] = useState('teacher')

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isLoading, isAuthenticated, navigate])

  useEffect(() => {
    if (isLoading || isAuthenticated) return

    refresh()
      .then(() => getMe())
      .then((user) => {
        if (user) {
          refreshUser(user)
          navigate('/dashboard', { replace: true })
        }
      })
      .catch(() => { })
  }, [isLoading, isAuthenticated, navigate, refreshUser])

  const handleGetStarted = () => navigate('/login')
  const handleSeeHow = (e) => {
    e.preventDefault()
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 min-h-screen selection:bg-green-500/30 selection:text-green-900 dark:selection:text-green-300">
      <PublicPageNav />

      {/* ── Hero Section ── */}
      <section className="relative pt-40 pb-20 px-6 overflow-hidden">
        {/* Editorial grids */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-500/5 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative max-w-5xl mx-auto text-center space-y-8 z-10">
          <h1 className="text-5xl md:text-7xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight leading-[1.05]">
            Keep your class <span className="text-green-500">in sync.</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-medium leading-relaxed">
            Upload your syllabus and let Clef structure the timeline. Advance a topic when you teach it, keeping every student automatically aligned.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={handleGetStarted}
              className="w-full sm:w-auto px-8 py-3.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-xl shadow-zinc-900/10 dark:shadow-none hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
            >
              Get started
              <ArrowRight size={16} />
            </button>
            <button
              onClick={handleSeeHow}
              className="w-full sm:w-auto px-8 py-3.5 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold rounded-full hover:bg-zinc-100/50 dark:hover:bg-zinc-900/50 transition-all"
            >
              Learn the method
            </button>
          </div>

          <div className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
            Integrates instantly with Google & GitHub accounts
          </div>
        </div>

        <DashboardMockup />
      </section>

      {/* ── Asymmetrical Split: Parser vs Timeline ── */}
      <section id="features" className="py-24 px-6 border-t border-zinc-200/50 dark:border-zinc-800/30 bg-zinc-100/30 dark:bg-zinc-900/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
                Syllabus to structure.<br />
                In under a minute.
              </h2>
              <p className="text-base text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                Stop copy-pasting items line-by-line. Clef's structural parser extracts units, topics, and ordering from any standard pdf document to layout your classroom dashboard.
              </p>
              
              <div className="space-y-4 pt-2">
                {[
                  'Drag in any syllabus PDF',
                  'Automatically generates clean ordered course nodes',
                  'Maintains absolute teacher control to drag, drop or edit'
                ].map((item) => (
                  <div key={item} className="flex gap-3 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                    <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Asymmetrical visual block */}
            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Syllabus input card */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[280px]">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 flex items-center justify-center text-zinc-500">
                    <UploadCloud size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">Upload course document</h4>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Accepts PDF, DOCX, VIDEO, AUDIO, IMAGE</p>
                  </div>
                </div>

                <div className="border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-center bg-zinc-50/50 dark:bg-zinc-950/20">
                  <div className="text-xs font-semibold text-green-500 bg-green-500/10 dark:bg-green-500/5 px-2.5 py-1.5 rounded-lg inline-block">
                    Syllabus_2026.pdf uploaded
                  </div>
                </div>
              </div>

              {/* Timeline Output card */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[280px] relative overflow-hidden">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Extracted course layout</span>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Structured course tree</h4>
                </div>

                <div className="space-y-2 mt-4 relative z-10 font-mono text-[11px]">
                  <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 flex items-center justify-between">
                    <span className="text-zinc-500">Unit 1: Fundamentals</span>
                    <span className="text-green-500 font-bold">4 Topics</span>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 pl-4 flex items-center justify-between">
                    <span className="text-zinc-700 dark:text-zinc-300">↳ Topic: Dependency Injection</span>
                    <span className="text-zinc-400 dark:text-zinc-500">Current</span>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 pl-4 flex items-center justify-between">
                    <span className="text-zinc-700 dark:text-zinc-300">↳ Topic: Service Containers</span>
                    <span className="text-zinc-400 dark:text-zinc-500">Next</span>
                  </div>
                </div>
                
                {/* Decorative fade at bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-zinc-900 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bento Grid: Modular Feature Cards ── */}
      <section className="py-24 px-6 bg-zinc-50 dark:bg-zinc-950">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Clean mechanics, built for real classes
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-xl font-medium">
              We skipped the administrative bloat to build a razor-sharp timeline system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* CARD 1: Dual-Role Access (Col span 1) */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-8 shadow-sm md:col-span-1 flex flex-col justify-between min-h-[360px]">
              <div className="space-y-2">
                <span className="text-xs font-bold text-green-500 tracking-wider uppercase">Unified accounts</span>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">Dual-role workspace</h3>
                <p className="text-sm text-zinc-400 dark:text-zinc-500 font-medium">
                  Every user account hosts both roles. Create your own subjects and enroll in others under a single portal.
                </p>
              </div>

              {/* Dynamic role card switcher */}
              <div className="space-y-3 pt-6">
                <div className="grid grid-cols-2 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <button 
                    onClick={() => setActiveRole('teacher')}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeRole === 'teacher' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    Teacher view
                  </button>
                  <button 
                    onClick={() => setActiveRole('student')}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeRole === 'student' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    Student view
                  </button>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-3 border border-zinc-200 dark:border-zinc-800/80 text-[11px] h-20 flex flex-col justify-center">
                  {activeRole === 'teacher' ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-zinc-800 dark:text-zinc-300 font-semibold">
                        <span>CS301: Advanced Java</span>
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-2 py-0.5 rounded-md">
                        <Lock size={9} />
                        Locked
                      </span>
                      </div>
                      <p className="text-zinc-400 dark:text-zinc-500">Edit curriculum, advance class, check materials, view join codes.</p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-zinc-800 dark:text-zinc-300 font-semibold">
                        <span>CS202: Data Structures</span>
                      </div>
                      <p className="text-zinc-400 dark:text-zinc-500">View live topic, download PDFs, view assignments. Read-only.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* CARD 2: Topic Attachments (Col span 2) */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-8 shadow-sm md:col-span-2 flex flex-col justify-between min-h-[360px] overflow-hidden">
              <div className="space-y-2">
                <span className="text-xs font-bold text-green-500 tracking-wider uppercase">Contextual files</span>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">Attachments in context</h3>
                <p className="text-sm text-zinc-400 dark:text-zinc-500 max-w-md font-medium">
                  Stop hiding downloads in bulk folders. Attach documents, homework, and videos to the exact topic they belong to.
                </p>
              </div>

              {/* Graphic Representation */}
              <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-4 space-y-3 mt-8">
                <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800/60 pb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Topic: JPA Entity Lifecycle</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                    <ClipboardList size={12} className="text-zinc-400" />
                    <span>Homework: Entity Mappings</span>
                  </div>
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                    <FileText size={12} className="text-green-500" />
                    <span>jpa-cheatsheet.pdf</span>
                  </div>
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                    <FileText size={12} className="text-blue-500" />
                    <span>Lecture Slides</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Asymmetrical Walkthrough Timeline ── */}
      <section className="py-24 px-6 border-t border-zinc-200/50 dark:border-zinc-800/30 bg-zinc-100/30 dark:bg-zinc-900/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Sticky heading left */}
            <div className="lg:col-span-5 lg:sticky lg:top-32 h-fit space-y-4">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                Setup is complete in three actions
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                No configurations. No heavy migrations. Just direct course coordination.
              </p>
            </div>

            {/* Timelines right */}
            <div className="lg:col-span-7 space-y-12 relative pl-6 border-l border-zinc-200 dark:border-zinc-800">
              
              <div className="space-y-3 relative">
                {/* Timeline node dot */}
                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-4 border-zinc-50 dark:border-zinc-950 bg-green-500" />
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Step 01</span>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Upload your syllabus</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  Drop your course outline into Clef. Our structural parser reads units, topics, and sequence automatically.
                </p>
              </div>

              <div className="space-y-3 relative">
                {/* Timeline node dot */}
                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-4 border-zinc-50 dark:border-zinc-950 bg-green-500" />
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Step 02</span>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Verify and tweak course nodes</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  Adjust and rename units and topics. You control the exact timeline before publication.
                </p>
              </div>

              <div className="space-y-3 relative">
                {/* Timeline node dot */}
                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-4 border-zinc-50 dark:border-zinc-950 bg-green-500" />
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Step 03</span>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Share join code</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  Give students the 6-character code. They log in and see exactly what topic is current, what materials are attached, and what homework is due.
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ── Final CTA Section (Minimal & High Contrast) ── */}
      <section className="py-24 px-6 bg-zinc-100 dark:bg-black relative overflow-hidden border-t border-zinc-200 dark:border-zinc-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-500/10 dark:from-green-500/5 via-transparent to-transparent pointer-events-none" />

        <div className="relative max-w-3xl mx-auto text-center z-10 space-y-8">
          <h2 className="text-4xl md:text-5xl font-black text-zinc-900 dark:text-white leading-tight tracking-tight">
            Your next class starts soon.<br />
            <span className="text-green-600 dark:text-green-400">Clef will have it ready.</span>
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed font-medium">
            Take the friction out of syllabus planning, file sharing, and topic progression today.
          </p>
          
          <button
            onClick={handleGetStarted}
            className="w-full sm:w-auto mx-auto px-8 py-3.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-100 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-xl flex items-center justify-center gap-2 whitespace-nowrap"
          >
            Get started <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
