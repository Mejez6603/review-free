import { ImageResponse } from 'next/og';
import { SHARE_IMAGE, SITE_NAME } from '@/lib/config/site';

export const alt = SHARE_IMAGE.alt;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = 'image/png';

const TAGS = ['Take quizzes', 'Create and share', 'No sign-up'];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#3f51b5',
          color: 'white',
        }}
      >
        <div style={{ display: 'flex', fontSize: 130 }}>{SITE_NAME}</div>
        <div style={{ display: 'flex', fontSize: 44, marginTop: 12 }}>
          Free practice quizzes for exams and school
        </div>
        <div style={{ display: 'flex', marginTop: 56 }}>
          {TAGS.map(tag => (
            <div
              key={tag}
              style={{
                display: 'flex',
                margin: '0 12px',
                padding: '14px 30px',
                borderRadius: 40,
                background: 'white',
                color: '#3f51b5',
                fontSize: 32,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
