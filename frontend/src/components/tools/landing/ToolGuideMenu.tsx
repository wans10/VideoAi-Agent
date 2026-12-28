import React from 'react';
import type { AppLocale } from '@/i18n/locales';
import { localizePathFromEnglish } from '@/lib/i18n/paths';
import { isCreatorPublicPathAvailable } from '@/lib/toolbox/creator-availability';
import { getToolArtwork } from '../toolbox-art';
import { ToolGuides } from './ToolGuides.client';
import { isKeyvoUnavailablePublicHref } from '@/config/keyvo-public-links';

export function ToolGuideMenu({ locale, active, onHub = false }: { locale: AppLocale; active?: string; onHub?: boolean }) {
  const t = (en: string, fr: string, es: string, zh: string) => ({ en, fr, es, zh })[locale];
  const guides = [
    ['storyboard', t('Plan a video in shots', 'Découper une scène en plans', 'Planificar una escena por planos', '按镜头规划视频')],
    ['character-builder', t('Keep a character consistent', 'Garder le même personnage', 'Mantener el mismo personaje', '让角色保持一致')],
    ['recast', t('Recast a character in a video', 'Changer le personnage d’une vidéo', 'Cambiar un personaje en un video', '替换视频中的角色')],
    ['angle', t('Change the camera angle', 'Changer le point de vue', 'Cambiar el ángulo de cámara', '改变拍摄角度')],
    ['video-restoration', t('Repair a video', 'Réparer une vidéo', 'Reparar un video', '修复视频')],
    ['upscale', t('Upscale an image or video', 'Augmenter la résolution', 'Aumentar la resolución', '提升分辨率')],
    ['background-removal', t('Remove a background', 'Supprimer un arrière-plan', 'Eliminar el fondo', '移除背景')],
    ['subtitles', t('Add subtitles to a video', 'Sous-titrer une vidéo', 'Agregar subtítulos a un video', '给视频添加字幕')],
    ['lip-sync', t('Sync a face to a voice', 'Synchroniser les lèvres et la voix', 'Sincronizar los labios con una voz', '让口型跟上语音')],
    ['product-photo-editor', t('Restyle a product photo', 'Retoucher une photo produit', 'Editar una foto de producto', '修改产品照片')],
    ['product-video-editor', t('Edit a product video', 'Modifier une vidéo produit', 'Editar un video de producto', '修改产品视频')],
    ['video-focus-fix', t('Bring a shot back into focus', 'Corriger la mise au point', 'Recuperar el enfoque', '修复虚焦画面')],
    ['motion-transfer', t('Transfer motion to a character', 'Transférer un mouvement', 'Transferir movimiento a un personaje', '把动作迁移到角色')],
  ] as const;
  const entries = guides
    .filter(([key]) => isCreatorPublicPathAvailable(`/tools/${key}`) && !isKeyvoUnavailablePublicHref(`/tools/${key}`))
    .map(([key, title]) => ({
      title,
      href: localizePathFromEnglish(locale, `/tools/${key}`),
      source: getToolArtwork(key),
      current: key === active,
    }));
  return (
    <ToolGuides
      label={t('Tool guides', 'Guides des outils', 'Guías de herramientas', '工具指南')}
      close={t('Close guides', 'Fermer les guides', 'Cerrar guías', '关闭指南')}
      all={t('Explore all tools', 'Tous les outils', 'Ver todas las herramientas', '查看全部工具')}
      allHref={onHub ? '#workshops' : localizePathFromEnglish(locale, '/tools')}
      inPage={Boolean(active) || onHub}
      entries={entries}
    />
  );
}
