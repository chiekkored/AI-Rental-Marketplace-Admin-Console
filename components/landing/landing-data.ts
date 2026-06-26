import {
  CalendarDays,
  Car,
  CheckCircle2,
  Heart,
  Home,
  MessageCircle,
  PackageCheck,
  Search,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";

export const navItems = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#renters", label: "For renters" },
  { href: "#owners", label: "For owners" },
  { href: "#safety", label: "Safety" },
  { href: "#faq", label: "FAQ" },
] as const;

export const previewScreens = [
  {
    alt: "Lend app showing recommended rentals and categories",
    caption: "Discover rentals nearby",
    src: "/landing/v2/discover.png",
  },
  {
    alt: "Lend app showing rental listing details",
    caption: "View listing details",
    src: "/landing/v2/listing-detail.png",
  },
  {
    alt: "Lend app showing selected rental dates and payment total",
    caption: "Choose rental dates",
    src: "/landing/v2/choose-dates.png",
  },
  {
    alt: "Lend app showing current and upcoming rentals",
    caption: "Track rentals",
    src: "/landing/v2/rentals.png",
  },
  {
    alt: "Lend app showing rental coordination messages",
    caption: "Chat before pickup",
    src: "/landing/v2/chat.png",
  },
] as const;

export const appHighlights = [
  "Discover rentals nearby",
  "View listing details",
  "Choose rental dates",
  "Chat with the owner",
  "Track current and upcoming rentals",
  "Save favorite listings",
] as const;

export const howItWorksSteps = [
  {
    description:
      "Browse rentals nearby and check details, photos, price, location, and availability.",
    icon: Search,
    title: "Find a rental",
  },
  {
    description: "Select the dates you need and send a rental request.",
    icon: CalendarDays,
    title: "Choose your dates",
  },
  {
    description:
      "Talk with the owner, agree on the details, and prepare for pickup.",
    icon: MessageCircle,
    title: "Chat and confirm",
  },
  {
    description:
      "Use QR checks during handover and return so both sides have a clear rental record.",
    icon: PackageCheck,
    title: "Handover and return",
  },
] as const;

export const renterBenefits = [
  "Rent only when you need something",
  "Save money instead of buying",
  "Browse by category",
  "Chat before confirming",
  "Save listings for later",
  "Review completed rentals",
] as const;

export const ownerBenefits = [
  "Earn from things you already own or manage",
  "Add photos, price, location, and inclusions",
  "Manage availability",
  "Review rental requests",
  "Chat with renters",
  "Track active and upcoming rentals",
] as const;

export const categories = [
  { icon: Car, name: "Vehicles" },
  { icon: Home, name: "Stays & spaces" },
  { icon: Wrench, name: "Tools & equipment" },
  { icon: Home, name: "Camping gear" },
  { icon: Star, name: "Event items" },
  { icon: CheckCircle2, name: "Sports equipment" },
  { icon: ShieldCheck, name: "Electronics" },
  { icon: Heart, name: "Travel essentials" },
] as const;

export const safetyItems = [
  "Clear listing details before booking",
  "Chat before the rental",
  "QR handover and return checks",
  "Date availability to avoid double bookings",
  "Reviews after completed rentals",
  "Location options that respect privacy",
] as const;

export const faqs = [
  {
    answer:
      "Lend is a peer-to-peer rental marketplace for items, vehicles, " +
      "stays, and spaces nearby.",
    question: "What is Lend?",
  },
  {
    answer:
      "No. Lend is for rentals, not borrowing money, loans, credit, or financing.",
    question: "Is Lend a lending or loan app?",
  },
  {
    answer:
      "You can rent practical things such as cameras, gadgets, tools, " +
      "camping gear, vehicles, stays, spaces, event essentials, sports " +
      "equipment, electronics, and travel essentials.",
    question: "What can I rent on Lend?",
  },
  {
    answer:
      "A renter chooses dates and sends a request. The owner can review " +
      "the details, chat with the renter, and confirm the rental when " +
      "both sides are ready.",
    question: "How do rental requests work?",
  },
  {
    answer:
      "Lend supports QR handover and QR return checks so both sides can " +
      "keep a clearer record when a rental is handed over and returned.",
    question: "How does handover and return work?",
  },
  {
    answer:
      "Yes. Owners can list rentals, add photos and details, set a price, " +
      "manage availability, and review rental requests.",
    question: "Can I list my own rentals?",
  },
  {
    answer:
      "Owners and renters can chat in the app before confirming details and while coordinating pickup or return.",
    question: "How do owners and renters communicate?",
  },
  {
    answer:
      "Lend is coming soon. You can contact us to ask about early access and launch updates.",
    question: "Is Lend available now?",
  },
] as const;
