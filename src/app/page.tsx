import Link from "next/link";
import { Zip } from "@/components/mascots";

export default function Home() {
  return (
    <main id="main" className="pocket">
      <div className="pocket-layer far" aria-hidden="true" />
      <div className="pocket-layer near" aria-hidden="true" />
      <div className="pocket-stage">
        <p className="planet-name">NCET · SAMANVAYA</p>
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 12, alignItems: "center" }}>
          <h1 className="planet-name" style={{ fontSize: "clamp(3rem, 8vw, 6rem)", margin: 0 }}>Blast off into practice.</h1>
          <Zip className="buddy-float" />
        </div>
        <nav className="planet-rail" aria-label="Choose a space">
          <Link className="planet-door" href="/learner/auth"><span className="planet-face" style={{ background: "#ffb703" }}>🚀</span><span className="planet-name">Learner</span></Link>
          <Link className="planet-door" href="/teacher/login"><span className="planet-face" style={{ background: "#80ed99" }}>📋</span><span className="planet-name">Teacher</span></Link>
          <Link className="planet-door" href="/parent/login"><span className="planet-face" style={{ background: "#ff8fab" }}>🏠</span><span className="planet-name">Parent</span></Link>
        </nav>
      </div>
    </main>
  );
}
