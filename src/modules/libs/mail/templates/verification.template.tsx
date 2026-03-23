import {
  Body,
  Head,
  Heading,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import { Html } from '@react-email/html';
import * as React from 'react';

interface VerificationTemplateProps {
  domain: string;
  token: string;
}

export function VerificationTemplate({
  domain,
  token,
}: VerificationTemplateProps) {
  const verificationLink = `${domain}/account/verify?token=${token}`;
  return (
    <Html>
      <Head />
      <Tailwind>
        <Body className="max-w-2xl mx-auto p-6 bg-slate-50">
          <Link
            href={verificationLink}
            className="inline-flex justify-center item-center rounded-full text-sm font-medium text-white bg-[#18B9AE] px-5 py-2"
          >
            Подтвердить почту
          </Link>
        </Body>
      </Tailwind>
    </Html>
  );
}
