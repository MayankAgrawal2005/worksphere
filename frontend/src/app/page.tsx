
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Project Management",
    description:
      "Organize projects, manage milestones and keep every project on track.",
    icon: "▦",
  },
  {
    number: "02",
    title: "Team Collaboration",
    description:
      "Bring your team together and make collaboration simple and effective.",
    icon: "♧",
  },
  {
    number: "03",
    title: "Task Management",
    description:
      "Create tasks, assign responsibilities and track work progress.",
    icon: "✓",
  },
  {
    number: "04",
    title: "Workflow Automation",
    description:
      "Simplify repetitive work and improve your team's productivity.",
    icon: "↗",
  },
];

const steps = [
  {
    number: "01",
    title: "Create a Workspace",
    description: "Set up your organization and bring your team together.",
  },
  {
    number: "02",
    title: "Create Projects",
    description: "Organize your work into manageable projects.",
  },
  {
    number: "03",
    title: "Assign Tasks",
    description: "Give team members clear responsibilities and deadlines.",
  },
  {
    number: "04",
    title: "Track Progress",
    description: "Monitor progress and keep everyone aligned.",
  },
];


export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
              W
            </div>

            <span className="text-xl font-bold tracking-tight">
              WorkSphere
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-slate-600 hover:text-blue-600">
              Features
            </a>

            <a href="#how-it-works" className="text-sm text-slate-600 hover:text-blue-600">
              How it works
            </a>

            <a href="#about" className="text-sm text-slate-600 hover:text-blue-600">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:inline-block"
            >
              Login
            </Link>

            <Link
              href="/signup"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>


      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-2 lg:px-8 lg:py-32">


          <div>
            <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              Project Management Made Simple
            </span>

            <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Manage Projects.
              <span className="block text-blue-600">
                Empower Teams.
              </span>
              Achieve More.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              WorkSphere brings your people, projects and workflows
              together in one platform. Plan better, collaborate
              smarter and deliver work with confidence.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Get Started →
              </Link>

              <Link
                href="/login"
                className="rounded-xl border border-slate-300 bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600"
              >
                Login to Workspace
              </Link>
            </div>

            <p className="mt-6 text-sm text-slate-500">
              One platform. Better collaboration. Smarter workflows.
            </p>
          </div>
          

          {/* Dashboard Preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-blue-200/40 blur-3xl" />

            <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-blue-100">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Workspace Overview
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your team's activity
                  </p>
                </div>

                <span className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                  ● Active
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  { label: "Total Projects", value: "24" },
                  { label: "Team Members", value: "18" },
                  { label: "Completed Tasks", value: "86" },
                  { label: "Pending Tasks", value: "12" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-4"
                  >
                    <p className="text-xs text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-slate-100 p-4">
                <div className="flex justify-between">
                  <p className="text-sm font-semibold">
                    Project Progress
                  </p>
                  <p className="text-sm font-semibold text-blue-600">
                    75%
                  </p>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-3/4 rounded-full bg-blue-600" />
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    { name: "Website Development", status: "Completed" },
                    { name: "Mobile Application", status: "In Progress" },
                    { name: "Marketing Campaign", status: "Pending" },
                  ].map((project) => (
                    <div
                      key={project.name}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="text-slate-600">
                        {project.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {project.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-slate-400">
                Illustrative dashboard preview · Sample data
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-600">
              Our Features
            </span>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Everything your team needs
            </h2>

            <p className="mt-5 leading-7 text-slate-600">
              Powerful tools to help your organization plan,
              collaborate and complete work efficiently.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl font-bold text-blue-600">
                  {feature.icon}
                </div>

                <p className="mt-6 text-xs font-semibold tracking-widest text-blue-600">
                  {feature.number}
                </p>

                <h3 className="mt-2 text-lg font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="bg-slate-50 py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-600">
              Simple Process
            </span>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              How WorkSphere works
            </h2>

            <p className="mt-5 text-slate-600">
              Get your team organized in four simple steps.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow-lg shadow-blue-200">
                  {step.number}
                </div>

                <h3 className="mt-6 text-lg font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-blue-600 px-8 py-16 text-center text-white shadow-xl shadow-blue-100 sm:px-16">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to organize your work?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-blue-100">
            Bring your projects, people and workflows together
            with WorkSphere.
          </p>

          <Link
            href="/signup"
            className="mt-8 inline-block rounded-xl bg-white px-8 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            Get Started →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-6 py-8 sm:flex-row sm:items-center lg:px-8">
          <div>
            <p className="text-lg font-bold">WorkSphere</p>
            <p className="mt-1 text-sm text-slate-500">
              Project Management & Workflow Automation Platform
            </p>
          </div>

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} WorkSphere. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
