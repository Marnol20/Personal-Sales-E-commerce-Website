import { SERVICES } from '../data/catalog';
import ServiceCard from '../components/ServiceCard';
import ContactSection from '../components/SalesRepContactSection';

export default function ServicesPage({ onInquire }) {
  return (
    <div>
      <section className="bg-navy-900 py-14 text-white sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Cebu Plumbing Services and Supplies
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Our Services
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Professional installation, maintenance, repair, and water treatment
            services for residential and commercial properties across Cebu.
          </p>
        </div>
      </section>

      <section className="bg-slate-50/70 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onInquire={onInquire}
              />
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </div>
  );
}
