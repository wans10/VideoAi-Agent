import type { AppLocale } from '@/i18n/locales';
import { localizePathFromEnglish } from '@/lib/i18n/paths';
import { isCreatorPublicPathAvailable } from '@/lib/toolbox/creator-availability';
import { ANGLE_ORBIT_ASSETS } from '../angle/landing/angle-landing-assets';
import results from '../creator-marketing/creator-results.json';
import { isKeyvoUnavailablePublicHref } from '@/config/keyvo-public-links';

// Project only approved stills. The two full clips and original files stay in the individual guides.
export function toolProof(locale: AppLocale) {
  const t = (en: string, fr: string, es: string, zh: string) => ({ en, fr, es, zh })[locale];
  const pairs = [
    {
      id: 'angle',
      title: t('Camera angle', 'Angle de vue', 'Ángulo de cámara', '拍摄角度'),
      action: t('Change the camera angle', 'Changer l’angle de caméra', 'Cambiar el ángulo de cámara', '改变拍摄角度'),
      before: ANGLE_ORBIT_ASSETS.storyboard.source,
      after: ANGLE_ORBIT_ASSETS.storyboard.output,
      altBefore: t(
        'A man on a coastal road, seen at eye level.',
        'Un homme sur une route côtière, filmé à hauteur de regard.',
        'Un hombre en una carretera costera, a la altura de los ojos.', '沿海公路上的一名男子，平视角度。',
      ),
      altAfter: t(
        'A high angle reveals the curve of the road.',
        'La vue en plongée révèle le virage de la route.',
        'La toma en picado muestra la curva de la carretera.', '俯拍画面展现出公路的弯道。',
      ),
    },
    {
      id: 'product-photo-editor',
      title: t('Product photo', 'Photo produit', 'Foto de producto', '产品照片'),
      action: t('Restyle a product photo', 'Retoucher une photo de produit', 'Editar una foto de producto', '修改产品照片'),
      before: results.photo.source.variants[1].src,
      after: results.photo.result.variants[1].src,
      altBefore: t(
        'A white sneaker on a gray background.',
        'Une basket blanche sur fond gris.',
        'Una zapatilla blanca sobre un fondo gris.', '灰色背景上的一只白色运动鞋。',
      ),
      altAfter: t(
        'The sneaker on a lit plinth in a blue set.',
        'La basket sur un socle éclairé, dans un décor bleu.',
        'La zapatilla sobre una base iluminada en un set azul.', '蓝色布景中，运动鞋摆在打光的展台上。',
      ),
    },
    {
      id: 'product-video-editor',
      title: t('Video edit', 'Vidéo produit', 'Edición de video', '视频修改'),
      action: t(
        'Watch both product videos',
        'Comparer les deux vidéos produit',
        'Comparar los dos videos de producto',
        '对比两条产品视频',
      ),
      before: results.video.source.poster,
      after: results.video.result.poster,
      altBefore: t(
        'A frame of a wristwatch against a blue backdrop.',
        'Image tirée du plan de la montre sur fond bleu.',
        'Fotograma de un reloj sobre un fondo azul.', '蓝色背景前一块腕表的画面。',
      ),
      altAfter: t(
        'The edited shot with a red eclipse behind the watch.',
        'Le plan modifié avec une éclipse rouge derrière la montre.',
        'En la toma editada, un eclipse rojo aparece detrás del reloj.', '修改后的镜头中，腕表后方出现一轮红色日食。',
      ),
    },
  ]
    .filter((pair) => isCreatorPublicPathAvailable('/tools/' + pair.id) && !isKeyvoUnavailablePublicHref('/tools/' + pair.id))
    .map((pair) => ({
      ...pair,
      href: localizePathFromEnglish(locale, '/tools/' + pair.id),
    }));

  return {
    pairs,
    label: t('Compare tool examples', 'Comparer les exemples des outils', 'Comparar ejemplos de las herramientas', '对比工具示例'),
    before: t('Original', 'Avant', 'Antes', '原图'),
    after: t('Result', 'Après', 'Después', '结果'),
  };
}
