import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { SHARE_IMAGE, SITE_NAME } from '@/lib/config/site';

export const alt = SHARE_IMAGE.alt;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = 'image/png';

const TAGS = ['Take quizzes', 'Create and share', 'No sign-up'];

export default async function OpengraphImage() {
  // The app icon: the white signature on the same blue as this picture.
  const icon = await readFile(path.join(process.cwd(), 'src/app/icon.png'));
  const logo = `data:image/png;base64,${icon.toString('base64')}`;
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={210} height={210} />
        <div style={{ display: 'flex', fontSize: 104 }}>{SITE_NAME}</div>
        <div style={{ display: 'flex', fontSize: 44, marginTop: 12 }}>
          Free practice quizzes for exams and school
        </div>
        <div style={{ display: 'flex', marginTop: 40 }}>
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
