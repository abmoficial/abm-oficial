
'use client';

import { useState } from 'react';
import { saveSite } from './actions';
import ImageUploadField from './ImageUploadField';
import HeroImagesField from './HeroImagesField';

const inp = {
  background: '#fff',
  color: 'var(--texto)',
  border: '1px solid #c9d4ce',
} as const;

function Field({
  name,
  label,
  defaultValue = '',
  textarea,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  textarea?: boolean;
}) {
  return (
    <label
      className="field"
      style={{ color: 'var(--texto)' }}
    >
      <span
        style={{
          color: 'var(--texto-claro)',
          fontSize: '0.9rem',
        }}
      >
        {label}
      </span>

      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          rows={3}
          style={inp}
        />
      ) : (
        <input
          name={name}
          defaultValue={defaultValue}
          style={inp}
        />
      )}
    </label>
  );
}

function ColorField({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  const id = `color-${name}`;

  return (
    <label
      className="field"
      style={{ color: 'var(--texto)' }}
    >
      <span
        style={{
          color: 'var(--texto-claro)',
          fontSize: '0.9rem',
        }}
      >
        {label}
      </span>

      <div
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <input
          type="color"
          defaultValue={defaultValue}
          onChange={(e) => {
            const el = document.getElementById(
              id
            ) as HTMLInputElement | null;

            if (el) el.value = e.target.value;
          }}
          style={{
            width: 56,
            height: 40,
            border: '1px solid #c9d4ce',
            borderRadius: 8,
            padding: 2,
            cursor: 'pointer',
          }}
        />

        <input
          id={id}
          name={name}
          type="text"
          defaultValue={defaultValue}
          pattern="#[0-9A-Fa-f]{6}"
          placeholder="#1a4d42"
          style={{
            flex: 1,
            background: '#fff',
            color: 'var(--texto)',
            border: '1px solid #c9d4ce',
            padding: '12px 14px',
            borderRadius: 12,
          }}
        />
      </div>
    </label>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h4
        style={{
          color: 'var(--verde)',
          fontSize: '0.85rem',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 14,
        }}
      >
        {title}
      </h4>

      {children}
    </div>
  );
}

export default function SiteForm({
  s,
}: {
  s: Record<string, any>;
}) {
  const [heroBusy, setHeroBusy] = useState(false);

  // Preserva as imagens cadastradas e o banner antigo.
  const heroImages: string[] =
    Array.isArray(s.hero_images) &&
    s.hero_images.length > 0
      ? s.hero_images
      : s.hero_image
        ? [s.hero_image]
        : [];

  return (
    <form
      action={saveSite}
      onSubmit={(e) => {
        if (heroBusy) {
          e.preventDefault();
        }
      }}
    >
      {/* IDENTIDADE VISUAL */}

      <Group title="Identidade">
        <Field
          name="site_name"
          label="Nome da associação"
          defaultValue={s.site_name}
        />

        <ImageUploadField
          name="logo_url"
          label="Logo da associação"
          defaultUrl={s.logo_url || ''}
        />

        <HeroImagesField
          initialImages={heroImages}
          onBusyChange={setHeroBusy}
        />
      </Group>

      {/* CORES DO SITE */}

      <Group title="Cores do site">
        <ColorField
          name="primary_color"
          label="Cor principal (títulos e destaques)"
          defaultValue={
            s.primary_color || '#1a4d42'
          }
        />

        <ColorField
          name="color_header"
          label="Cor do cabeçalho"
          defaultValue={
            s.color_header ||
            s.primary_color ||
            '#0f2e28'
          }
        />

        <ColorField
          name="color_footer"
          label="Cor do rodapé"
          defaultValue={
            s.color_footer ||
            s.primary_color ||
            '#0f2e28'
          }
        />

        <ColorField
          name="color_button"
          label="Cor dos botões"
          defaultValue={
            s.color_button ||
            s.primary_color ||
            '#1a4d42'
          }
        />

        <ColorField
          name="color_button_text"
          label="Cor do texto dos botões"
          defaultValue={
            s.color_button_text || '#ffffff'
          }
        />
      </Group>

      {/* BANNER PRINCIPAL */}

      <Group title="Banner principal">
        <Field
          name="hero_title"
          label="Título"
          defaultValue={s.hero_title}
        />

        <Field
          name="hero_text"
          label="Texto"
          defaultValue={s.hero_text}
          textarea
        />

        <Field
          name="button_text"
          label="Texto do botão"
          defaultValue={s.button_text}
        />
      </Group>

      {/* SOBRE A ASSOCIAÇÃO */}

      <Group title="Seção Sobre">
        <Field
          name="about_title"
          label="Título"
          defaultValue={s.about_title}
        />

        <Field
          name="about_text"
          label="Texto"
          defaultValue={s.about_text}
          textarea
        />
      </Group>

      {/* TÍTULOS DAS SEÇÕES */}

      <Group title="Títulos das seções">
        <Field
          name="stories_title"
          label="Título Histórias"
          defaultValue={s.stories_title}
        />

        <Field
          name="stories_subtitle"
          label="Subtítulo Histórias"
          defaultValue={s.stories_subtitle}
          textarea
        />

        <Field
          name="impact_title"
          label="Título Impacto"
          defaultValue={s.impact_title}
        />

        <Field
          name="impact_subtitle"
          label="Subtítulo Impacto"
          defaultValue={s.impact_subtitle}
          textarea
        />

        <Field
          name="donate_title"
          label="Título Doação"
          defaultValue={s.donate_title}
        />

        <Field
          name="donate_subtitle"
          label="Subtítulo Doação"
          defaultValue={s.donate_subtitle}
          textarea
        />

        <Field
          name="cta_title"
          label="Título CTA final"
          defaultValue={s.cta_title}
        />

        <Field
          name="cta_text"
          label="Texto CTA final"
          defaultValue={s.cta_text}
          textarea
        />
      </Group>

      {/* RODAPÉ E CONTATOS */}

      <Group title="Rodapé e contato">
        <Field
          name="footer_text"
          label="Texto do rodapé"
          defaultValue={s.footer_text}
        />

        <Field
          name="contact_email"
          label="E-mail de contato"
          defaultValue={s.contact_email}
        />

        <Field
          name="contact_whatsapp"
          label="WhatsApp (somente números)"
          defaultValue={s.contact_whatsapp}
        />

        <Field
          name="youtube_url"
          label="Link YouTube"
          defaultValue={s.youtube_url}
        />

        <Field
          name="instagram_url"
          label="Link Instagram"
          defaultValue={s.instagram_url}
        />
      </Group>

      {/* BOTÃO SALVAR */}

      {heroBusy && (
        <p
          role="status"
          style={{
            color: 'var(--verde)',
            background: '#e8f3f0',
            padding: 12,
            borderRadius: 10,
            marginBottom: 12,
            fontSize: 14,
          }}
        >
          Enviando imagens do banner.
          Aguarde a conclusão para salvar.
        </p>
      )}

      <button
        className="btn btn-primary"
        type="submit"
        disabled={heroBusy}
        style={{
          marginTop: 8,
          opacity: heroBusy ? 0.6 : 1,
          cursor: heroBusy ? 'wait' : 'pointer',
        }}
      >
        {heroBusy
          ? 'Enviando imagens...'
          : 'Salvar tudo'}
      </button>
    </form>
  );
}
