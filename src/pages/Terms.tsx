import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function Terms() {
  const { data } = useSiteData()
  const name = data.settings?.clinic_name ?? 'Vedic Skin Aesthetics'
  return (
    <PageShell>
      <section className="pt-40 pb-24 bg-cream">
        <div className="container-x max-w-3xl">
          <Reveal>
            <h1 className="font-serif text-4xl md:text-5xl text-dark">Terms & Conditions</h1>
            <div className="mt-10 space-y-6 text-coal leading-relaxed">
              <p>By using the {name} website, you agree to the following terms.</p>
              <h2 className="font-serif text-2xl text-dark">Appointment Enquiries</h2>
              <p>
                Submitting the appointment form creates an enquiry request only. It does not confirm
                an appointment. All appointments are subject to confirmation by the clinic team.
              </p>
              <h2 className="font-serif text-2xl text-dark">Information Accuracy</h2>
              <p>
                Content on this website is provided for general information. Treatment outcomes vary
                by individual. Please consult with the clinic for personalised advice.
              </p>
              <h2 className="font-serif text-2xl text-dark">Intellectual Property</h2>
              <p>
                All content, images and the {name} name and logo are the property of the clinic and
                may not be reproduced without permission.
              </p>
              <h2 className="font-serif text-2xl text-dark">Changes</h2>
              <p>We may update these terms at any time. Continued use of the website constitutes acceptance.</p>
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
