import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function Privacy() {
  const { data } = useSiteData()
  const name = data.settings?.clinic_name ?? 'Vedic Skin Aesthetics'
  return (
    <PageShell>
      <section className="pt-40 pb-24 bg-cream">
        <div className="container-x max-w-3xl">
          <Reveal>
            <h1 className="font-serif text-4xl md:text-5xl text-dark">Privacy Policy</h1>
            <div className="mt-10 space-y-6 text-coal leading-relaxed">
              <p>
                {name} ("we", "the clinic") respects your privacy. This policy explains what
                information we collect through this website and how it is used.
              </p>
              <h2 className="font-serif text-2xl text-dark">Information We Collect</h2>
              <p>
                When you submit an appointment enquiry or contact form, we collect details such as
                your name, mobile number, email address, preferred appointment details and any message
                you provide.
              </p>
              <h2 className="font-serif text-2xl text-dark">How We Use It</h2>
              <p>
                Your information is used solely to respond to your enquiry, schedule consultations and
                communicate with you about your visit. We do not sell your personal information.
              </p>
              <h2 className="font-serif text-2xl text-dark">Data Security</h2>
              <p>
                Appointment enquiries are stored securely and accessible only to authorised clinic
                administrators. Please do not share sensitive medical information through this
                website.
              </p>
              <h2 className="font-serif text-2xl text-dark">Contact</h2>
              <p>
                For privacy-related questions, contact us at {data.settings?.email ?? 'the clinic email'}
                {data.settings?.phone ? ` or ${data.settings.phone}` : ''}.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
