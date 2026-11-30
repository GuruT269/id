import Link from "next/link";

export default function Home() {
  return (
    <main id="main" className="pocket glass-entry">
      <div className="pocket-stage">
        <p className="ks-kicker">NCET · SAMANVAYA</p>
        <h1 className="glass-title">A quiet orbit for practice.</h1>
        <p className="glass-lead">Three spaces. One record. Learners move among luminous worlds. Teachers and families keep a clear glass desk.</p>
        <nav className="glass-portals" aria-label="Choose a space">
          <Link href="/learner/auth"><strong>Learner</strong><span>Enter the orbit</span></Link>
          <Link href="/teacher/login"><strong>Teacher</strong><span>Evidence and decisions</span></Link>
          <Link href="/parent/login"><strong>Parent</strong><span>Approved progress</span></Link>
        </nav>
      </div>
    </main>
  );
}
