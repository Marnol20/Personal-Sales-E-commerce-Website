/**
 * CEBU PLUMBING SERVICES AND SUPPLIES — Business & Contact Configuration
 * Based on the official business details provided.
 * Editable in Supabase (`salesperson` table) or directly here as fallback.
 */
export const SALES_REP = {
  businessName: 'CEBU PLUMBING WATER TREATMENT SUPPLY AND SERVICES',
  shortName: 'CEBU PLUMBING',
  businessTagline: 'Water Treatment Supply and Services',
  name: 'CEBU PLUMBING WATER TREATMENT SUPPLY AND SERVICES',
  position: 'Sales & Service Inquiries',
  phoneDisplay: '0993-931-7109',
  phoneHref: 'tel:+639939317109',
  secondaryPhoneDisplay: '0995-194-0207',
  secondaryPhoneHref: 'tel:+639951940207',
  email: 'cebuplumbingservicesandsupply@gmail.com',
  emailHref: 'mailto:cebuplumbingservicesandsupply@gmail.com',
  facebookUrl: '',
  facebookLabel: 'Facebook Page (URL to be provided)',
  messengerUrl: '',
  messengerLabel: 'Messenger (URL to be provided)',
  location: 'J. Pitogo St., Porok Okra, Catarman, Lilo-an, Cebu',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Catarman,+Liloan,+Cebu,+Philippines&output=embed',
  bio: "At Cebu Plumbing Services and Supplies, we're dedicated to keeping your home's water systems flowing smoothly and safely. From everyday plumbing essentials to advanced water treatment solutions, we provide everything you need for clean, efficient, and reliable water in every tap.",
};

export function buildEmailInquiryLink(productName, rep = SALES_REP) {
  const subject = encodeURIComponent(`Product Inquiry: ${productName}`);
  const body = encodeURIComponent(
    `Hello ${rep.businessName},\n\nI would like to inquire about "${productName}". Please share pricing, availability, and specifications.\n\nThank you!`
  );
  return `mailto:${rep.email}?subject=${subject}&body=${body}`;
}

export function buildMessengerInquiryLink(productName, rep = SALES_REP) {
  if (!rep.messengerUrl) return '';
  const text = encodeURIComponent(
    `Hello! I would like to inquire about: ${productName}`
  );
  return `${rep.messengerUrl}?text=${text}`;
}
