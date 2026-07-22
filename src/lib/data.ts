
// Hardcoded services and areas — matches index.astro
const SERVICES = [
    "Plumbing leak detection",
    "Plumbing leak repair",
    "Plumbing pipe repair",
    "Shower installation",
    "Tap installation",
    "Toilet installation",
    "Water heater installation",
    "Water tank installation",
    "Water tank repair",
    "Drain cleaning",
    "Sewer repair",
    "Commercial plumbing",
    "Contract plumbing",
    "Emergency Services",
    "Plumbing Inspection",
    "Plumbing Maintenance",
    "Housing Plumbing Contractor",
    "Kitchen Plumbing",
    "Solar Installation",
];

const SERVICE_AREAS = [
    "Kathmandu",
    "Lalitpur",
    "Pokhara",
];

export async function getServiceAreas(): Promise<string[]> {
    return SERVICE_AREAS;
}

export async function getServices(): Promise<string[]> {
    return SERVICES;
}