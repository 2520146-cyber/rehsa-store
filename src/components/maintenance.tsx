import Link from "next/link";

export default function MaintenancePage() {
  return (
    <div className="min-h-screen grid place-items-center bg-blush-2 px-6 text-center">
      <div>
        <div className="font-serif text-[clamp(4rem,14vw,9rem)] leading-none text-rose">REHSA</div>
        <p className="text-mocha/70 mt-6 mb-10 leading-relaxed">
          The atelier is briefly closed for a private viewing.<br />
          Please check back shortly.
        </p>
        <Link href="/admin" className="btn">Staff Entrance</Link>
      </div>
    </div>
  );
}
