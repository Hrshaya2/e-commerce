import React from 'react';

export function KokoLogo({ className = 'h-4 w-auto' }: { className?: string }) {
  return (
    <img
      src="/logos/koko.png"
      alt="Koko"
      className={`${className} object-contain inline-block`}
    />
  );
}

export function MintpayLogo({
  variant = 'light',
  className = 'h-4 w-auto',
}: {
  variant?: 'light' | 'pill';
  className?: string;
}) {
  return (
    <img
      src={variant === 'pill' ? '/logos/mintpay-pill.png' : '/logos/mintpay-wordmark.webp'}
      alt="Mintpay"
      className={`${className} object-contain inline-block`}
    />
  );
}

export function PayzyLogo({ className = 'h-4 w-auto' }: { className?: string }) {
  return (
    <img
      src="/logos/payzy.png"
      alt="Payzy"
      className={`${className} object-contain inline-block`}
    />
  );
}

export function PayHereBanner({ className = 'h-9 w-auto' }: { className?: string }) {
  return (
    <img
      src="/logos/payhere-banner.png"
      alt="PayHere — Visa, MasterCard, Amex, LankaPay, Frimi, Genie"
      className={`${className} object-contain`}
    />
  );
}

export function WhatsAppLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.352.613 4.648 1.78 6.672L2.56 29.333l6.827-1.79A13.28 13.28 0 0 0 16.004 29.333c7.363 0 13.33-5.973 13.33-13.333S23.367 2.667 16.004 2.667zm0 24.4c-1.995 0-3.95-.536-5.656-1.55l-.405-.24-4.205 1.103 1.122-4.1-.264-.42A11.03 11.03 0 0 1 4.937 16c0-6.103 4.965-11.067 11.067-11.067 6.1 0 11.063 4.964 11.063 11.067 0 6.102-4.963 11.067-11.063 11.067zm6.068-8.285c-.333-.167-1.97-.972-2.275-1.083-.305-.11-.527-.167-.75.167-.22.333-.86 1.083-1.054 1.305-.194.222-.388.25-.72.083-.334-.167-1.406-.518-2.678-1.652-.99-.883-1.658-1.974-1.852-2.307-.194-.333-.02-.513.146-.68.15-.15.333-.388.5-.582.166-.195.22-.334.332-.556.11-.222.056-.416-.028-.583-.083-.167-.75-1.806-1.027-2.473-.27-.65-.546-.56-.75-.57-.193-.01-.415-.012-.637-.012-.222 0-.583.083-.888.416-.305.334-1.166 1.14-1.166 2.778s1.194 3.223 1.36 3.445c.167.222 2.35 3.587 5.692 5.03.795.343 1.416.548 1.9.702.798.254 1.525.218 2.1.132.64-.096 1.97-.805 2.248-1.583.277-.778.277-1.445.194-1.583-.083-.14-.305-.223-.638-.39z" />
    </svg>
  );
}

export function VisaLogo({ className = 'h-4 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 22" className={className} aria-label="Visa">
      <rect width="64" height="22" rx="4" fill="#ffffff" />
      <path
        d="M25.8 16.5h-3.1l1.9-11.2h3.1l-1.9 11.2zm12.9-10.9c-.6-.2-1.6-.5-2.8-.5-3.1 0-5.3 1.6-5.3 3.9 0 1.7 1.6 2.6 2.8 3.2 1.2.6 1.6.9 1.6 1.5 0 .8-1 1.2-1.9 1.2-1.3 0-2-.2-3-.6l-.4-.2-.4 2.6c.7.3 2.1.6 3.6.6 3.3 0 5.4-1.6 5.5-4 0-1.3-.8-2.4-2.6-3.2-1.1-.5-1.8-.9-1.8-1.5 0-.5.6-1 1.8-1 1 0 1.8.2 2.4.4l.3.1.2-2.5zm8.1-.3h-2.4c-.7 0-1.3.2-1.6.9l-4.6 10.3h3.3l.7-1.8h4l.4 1.8h2.9l-2.7-11.2zm-3.8 7.2l1.6-4.2.9 4.2h-2.5zM20.4 5.3l-3.1 7.6-.3-1.6c-.6-1.9-2.4-3.9-4.4-4.9l2.8 10.1h3.3l5-11.2h-3.3z"
        fill="#1A1F71"
      />
      <path
        d="M14.5 5.3H9.4l-.1.3c3.9 1 6.5 3.3 7.6 6.1l-1.1-5.5c-.2-.7-.7-.9-1.3-.9z"
        fill="#F79E1B"
      />
    </svg>
  );
}

export function MastercardLogo({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 30" className={className} aria-label="Mastercard">
      <rect width="48" height="30" rx="5" fill="#ffffff" />
      <circle cx="19" cy="15" r="8.5" fill="#EB001B" />
      <circle cx="29" cy="15" r="8.5" fill="#F79E1B" />
      <path
        d="M24 8.3a8.5 8.5 0 0 0 0 13.4 8.5 8.5 0 0 0 0-13.4z"
        fill="#FF5F00"
      />
    </svg>
  );
}

export function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

export function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}
