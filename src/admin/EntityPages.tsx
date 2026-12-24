import { CrudPage } from './CrudPage'

const treatmentFields = [
  { name: 'title', label: 'Title', required: true },
  {
    name: 'category', label: 'Category', type: 'select' as const, required: true,
    options: [
      { value: 'skin', label: 'Skin Care' },
      { value: 'hair', label: 'Hair Care' },
      { value: 'cosmetology', label: 'Cosmetology' },
      { value: 'nutrition', label: 'Nutrition & Wellness' },
    ],
  },
  { name: 'slug', label: 'Slug (URL)', placeholder: 'e.g. skin-consultation' },
  { name: 'description', label: 'Description', type: 'textarea' as const },
  { name: 'image_url', label: 'Image', type: 'image' as const },
  { name: 'price', label: 'Price (optional, e.g. ₹999)', placeholder: 'Leave empty to hide' },
  { name: 'sort_order', label: 'Sort Order', type: 'number' as const },
  { name: 'published', label: 'Published', type: 'checkbox' as const },
]

export function TreatmentsAdmin() {
  return (
    <CrudPage
      table="treatments"
      title="Treatments Management"
      fields={treatmentFields}
      defaults={{ category: 'skin', sort_order: 0, published: true }}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'price', label: 'Price' },
        { key: 'published', label: 'Status', render: (r) => (r.published ? 'Published' : 'Draft') },
      ]}
    />
  )
}

const teamFields = [
  { name: 'name', label: 'Full Name', required: true },
  { name: 'designation', label: 'Designation' },
  { name: 'qualification', label: 'Qualification' },
  { name: 'bio', label: 'Short Biography', type: 'textarea' as const },
  { name: 'photo_url', label: 'Photograph', type: 'image' as const },
  { name: 'published', label: 'Published', type: 'checkbox' as const },
]

export function TeamAdmin() {
  return (
    <CrudPage
      table="team_members"
      title="Team Management"
      fields={teamFields}
      defaults={{ published: true }}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'qualification', label: 'Qualification' },
        { key: 'published', label: 'Status', render: (r) => (r.published ? 'Published' : 'Draft') },
      ]}
    />
  )
}

const testimonialFields = [
  { name: 'client_name', label: 'Client Name (or "A Client")', required: true },
  { name: 'review', label: 'Review', type: 'textarea' as const, required: true },
  { name: 'rating', label: 'Rating (1–5)', type: 'number' as const },
  { name: 'source', label: 'Review Source (e.g. Google)' },
  { name: 'image_url', label: 'Review Screenshot / Photo', type: 'image' as const },
  { name: 'published', label: 'Published', type: 'checkbox' as const },
]

export function TestimonialsAdmin() {
  return (
    <CrudPage
      table="testimonials"
      title="Testimonials Management"
      fields={testimonialFields}
      defaults={{ rating: 5, published: true }}
      columns={[
        { key: 'client_name', label: 'Client' },
        { key: 'review', label: 'Review', render: (r) => <span className="line-clamp-2">{String(r.review)}</span> },
        { key: 'rating', label: 'Rating' },
        { key: 'published', label: 'Status', render: (r) => (r.published ? 'Published' : 'Draft') },
      ]}
    />
  )
}

const galleryFields = [
  { name: 'title', label: 'Title', required: true },
  {
    name: 'category', label: 'Category', type: 'select' as const, required: true,
    options: [
      { value: 'Clinic Interior', label: 'Clinic Interior' },
      { value: 'Clinic Environment', label: 'Clinic Environment' },
      { value: 'Doctor', label: 'Doctor' },
      { value: 'Team', label: 'Team' },
      { value: 'Activities', label: 'Activities' },
      { value: 'Treatment Photos', label: 'Treatment Photos' },
    ],
  },
  { name: 'image_url', label: 'Image', type: 'image' as const, required: true },
  { name: 'published', label: 'Published', type: 'checkbox' as const },
]

export function GalleryAdmin() {
  return (
    <CrudPage
      table="gallery_images"
      title="Gallery Management"
      fields={galleryFields}
      defaults={{ category: 'Clinic Environment', published: true }}
      columns={[
        { key: 'image_url', label: 'Photo', render: (r) => <img src={String(r.image_url)} alt="" className="h-12 w-16 object-cover" /> },
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'published', label: 'Status', render: (r) => (r.published ? 'Published' : 'Draft') },
      ]}
    />
  )
}

const awardFields = [
  { name: 'title', label: 'Title', required: true },
  { name: 'description', label: 'Description', type: 'textarea' as const },
  { name: 'year', label: 'Year' },
  { name: 'image_url', label: 'Certificate Image', type: 'image' as const },
  { name: 'published', label: 'Published', type: 'checkbox' as const },
]

export function AwardsAdmin() {
  return (
    <CrudPage
      table="awards"
      title="Awards Management"
      fields={awardFields}
      defaults={{ published: true }}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'year', label: 'Year' },
        { key: 'published', label: 'Status', render: (r) => (r.published ? 'Published' : 'Draft') },
      ]}
    />
  )
}

const offerFields = [
  { name: 'title', label: 'Offer Title', required: true },
  { name: 'description', label: 'Description', type: 'textarea' as const },
  { name: 'valid_until', label: 'Valid Until', type: 'date' as const },
  { name: 'image_url', label: 'Banner Image', type: 'image' as const },
  { name: 'published', label: 'Published / Active', type: 'checkbox' as const },
]

export function OffersAdmin() {
  return (
    <CrudPage
      table="offers"
      title="Offers Management"
      fields={offerFields}
      defaults={{ published: true }}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'valid_until', label: 'Valid Until' },
        { key: 'published', label: 'Status', render: (r) => (r.published ? 'Active' : 'Inactive') },
      ]}
    />
  )
}
