import Link from 'next/link';

export default function AuthChooser() {
  return (
    <main className="gate">
      <section className="gate-hero">
        <div>
          <h1>Choose your space</h1>
          <div className="role-row">
            <Link className="role-link" href="/learner/auth"><strong>Learner</strong><span>Sign in to the orbit</span></Link>
            <Link className="role-link" href="/teacher/login"><strong>Teacher</strong><span>Open the studio</span></Link>
            <Link className="role-link" href="/parent/login"><strong>Parent</strong><span>Open the family studio</span></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
