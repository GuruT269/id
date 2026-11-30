import Link from "next/link";
import { Kite } from "@/components/mascots";

export default function Home() {
  return (
    <main id="main" className="ks-sky">
      <div className="ks-stars" aria-hidden="true" />
      <div className="ks-wrap ks-landing">
        <header className="ks-top">
          <Link className="ks-brand" href="/">
            <Kite className="h-14 w-16" />
            <span><strong>SAMANVAYA</strong><small>NCET · Kindred Sky</small></span>
          </Link>
          <p className="ks-kicker">Learning, wide enough for every pace</p>
        </header>
        <section className="ks-hero">
          <div>
            <p className="ks-kicker">Nagarjuna College of Engineering and Technology</p>
            <h1 className="ks-display">Unleash the sky they already carry.</h1>
            <p>Three connected spaces share one record of practice. Learners travel animated worlds. Teachers and families keep a clear, respectful desk beside them.</p>
          </div>
          <Kite className="ks-mascot" />
        </section>
        <nav className="ks-portals" aria-label="Choose a space">
          <Link className="ks-portal" data-tone="learner" href="/learner/auth">
            <strong className="ks-display">Learner</strong>
            <span>Enter the Kindred Sky and pick a world.</span>
          </Link>
          <Link className="ks-portal" data-tone="teacher" href="/teacher/login">
            <strong className="ks-display">Teacher</strong>
            <span>Evidence, assignments and drafts you approve.</span>
          </Link>
          <Link className="ks-portal" data-tone="parent" href="/parent/login">
            <strong className="ks-display">Parent</strong>
            <span>Approved milestones, home practice and consent.</span>
          </Link>
        </nav>
      </div>
    </main>
  );
}
