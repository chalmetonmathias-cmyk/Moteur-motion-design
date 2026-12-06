#!/usr/bin/env python3
"""Couvertures TikTok de L'Énigme Vraie (1080×1920, JPEG).

Pour chaque épisode :
  1. image de fond propre : une frame du storyboard, rendue par le moteur
     (scripts/render.mjs) SANS sous-titres, bandeau de marque ni étiquettes 2D ;
  2. composition avec Pillow : grand titre accrocheur, pastille de la chaîne,
     tampon « HISTOIRE VRAIE ».

Le titre reste dans la zone visible de la grille du profil TikTok (recadrage
3:4 centré : y de 240 à 1680).

Usage :
  python3 chaines/lenigme-vraie/couvertures.py               # tous les épisodes
  python3 chaines/lenigme-vraie/couvertures.py 13_lac-nyos   # un seul
→ sortie/<épisode>/couverture.jpg

Prérequis : Node + Playwright (comme pour render.mjs), Pillow, curl.
Les polices (Google Fonts, licences libres) sont téléchargées une fois dans
~/.cache/lenigme-vraie/polices.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / 'chaines' / 'lenigme-vraie' / 'sortie'
POLICES = Path.home() / '.cache' / 'lenigme-vraie' / 'polices'
W, H = 1080, 1920
ZONE = (240, 1680)  # partie visible dans la grille du profil (3:4)

URL_POLICES = {
    'LilitaOne-Regular.ttf': 'ofl/lilitaone/LilitaOne-Regular.ttf',
    'PlayfairDisplay[wght].ttf': 'ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf',
    'Inter[opsz,wght].ttf': 'ofl/inter/Inter%5Bopsz,wght%5D.ttf',
    'SpecialElite-Regular.ttf': 'apache/specialelite/SpecialElite-Regular.ttf',
}

# Styles : « 2d » = charte d'origine (nuit + or, Playfair), « toon » = dessin animé 3D (Lilita One).
STYLES = {
    '2d': dict(police=('PlayfairDisplay[wght].ttf', 'Black'), blanc='#fff6e3', accent='#f3d792',
               encre='#0b0c10', contour=0, ombre=0.85, voile='#0b0c10', pastille='#151821', or_='#d8a84e',
               maj=True),
    'toon': dict(police=('LilitaOne-Regular.ttf', None), blanc='#ffffff', accent='#ffd23f',
                 encre='#1c1430', contour=12, ombre=0.6, voile='#1c1430', pastille='#1c1430', or_='#ffd23f',
                 maj=True),
}

# Une entrée par épisode.
#   t        : instant de la frame de fond (s)
#   garder   : ids de calques 2D à conserver (par défaut, on ne garde que les fonds « path » et la 3D)
#   tout     : garder tous les calques de la scène (épisodes 2D)
#   haut/bas : lignes du titre ; « *texte* » = ligne en couleur d'accent
#   sous     : petite ligne sous le titre (facultatif)
#   tampon   : (x, y, rotation) du tampon « HISTOIRE VRAIE », ou None
EPISODES: dict[str, dict] = {
    '11_masque-de-fer': dict(style='2d', t=5.8, tout=True,
                             bas=['LE PRISONNIER', '*SANS VISAGE*'], bas_y=1170,
                             sous='34 ans au secret. Qui était-il ?', tampon=(540, 1595, -6)),
    '12_toungouska': dict(style='2d', t=4.8, tout=True,
                          bas=['UNE EXPLOSION…', '*SANS CRATÈRE*'], bas_y=1170,
                          sous='80 millions d’arbres rasés en Sibérie', tampon=(540, 1595, -6)),
    '13_lac-nyos': dict(style='toon', t=6.0,
                        bas=['CE LAC A TUÉ', '*1 746 PERSONNES*', 'EN UNE NUIT'], bas_y=1150,
                        tampon=(770, 470, -8)),
    '14_guerre-des-emeus': dict(style='toon', t=31.5,
                                bas=['L’ARMÉE A PERDU', 'UNE GUERRE…', '*CONTRE DES OISEAUX*'], bas_y=1130,
                                tampon=(770, 470, -8)),
    '15_roanoke': dict(style='toon', t=36.2, garder=['mot'],
                       haut=['*115 COLONS*', 'DISPARUS…'], bas=['ET UN SEUL', '*MOT GRAVÉ*'], bas_y=1280,
                       tampon=None),
    '16_melasse-boston': dict(style='toon', t=3.6,
                              haut=['UNE VAGUE', 'DE 8 MÈTRES…', '*DE MÉLASSE*'], tampon=(770, None, -8)),
    '17_wojtek': dict(style='toon', t=31.0,
                      haut=['CE CAPORAL', 'DE L’ARMÉE POLONAISE…'], bas=['*ÉTAIT UN OURS*'], bas_y=1470,
                      tampon=None),
    '18_vol-19': dict(style='toon', t=35.0, garder=['pluie', 'eclair-1', 'eclair-2'],
                      haut=['5 AVIONS DÉCOLLENT…', '*AUCUN*', '*NE REVIENT*'], tampon=(770, None, -8)),
    '19_phineas-gage': dict(style='toon', t=22.6, garder=['schema', 'detonation-f'],
                            haut=['UNE BARRE DE FER', 'LUI TRAVERSE LE CRÂNE…'], bas=['*IL SE RELÈVE*'], bas_y=1490,
                            tampon=None),
}


# ---------------------------------------------------------------- polices
def police(nom: str, taille: int, variante: str | None = None) -> ImageFont.FreeTypeFont:
    chemin = POLICES / nom
    if not chemin.exists():
        POLICES.mkdir(parents=True, exist_ok=True)
        url = 'https://raw.githubusercontent.com/google/fonts/main/' + URL_POLICES[nom]
        subprocess.run(['curl', '-sfL', '-o', str(chemin), url], check=True)
    f = ImageFont.truetype(str(chemin), taille)
    if variante:
        f.set_variation_by_name(variante)
    return f


# ---------------------------------------------------------------- fond
def scene_a(sb: dict, t: float) -> tuple[dict, float]:
    debut = 0.0
    for s in sb['scenes']:
        if debut <= t < debut + s['duration']:
            return s, debut
        debut += s['duration']
    raise ValueError(f'aucune scène à t={t}')


def fond(ep: str, cfg: dict, dossier: Path) -> Image.Image:
    sb = json.loads((SORTIE / ep / 'storyboard.json').read_text(encoding='utf-8'))
    sb['overlays'] = []  # barre de progression, marque, sous-titres
    if not cfg.get('tout'):
        s, _ = scene_a(sb, cfg['t'])
        garder = set(cfg.get('garder', []))
        s['layers'] = [l for l in s['layers']
                       if l.get('id') in garder or (l['type'] in ('path', 'scene3d')
                                                    and not l.get('id', '').endswith(('-bandeau',)))]
    chemin = dossier / f'{ep}.json'
    chemin.write_text(json.dumps(sb), encoding='utf-8')
    env = dict(os.environ)
    env.setdefault('PROXY', os.environ.get('HTTPS_PROXY', ''))
    if 'NODE_PATH' not in env:
        env['NODE_PATH'] = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
    images = dossier / ep
    subprocess.run(['node', 'scripts/render.mjs', str(chemin), os.devnull, '--sans-video',
                    '--images', str(cfg['t']), str(images)],
                   cwd=RACINE, env=env, check=True, stdout=subprocess.DEVNULL)
    png = sorted(images.glob('t*.png'))[0]
    return Image.open(png).convert('RGB').resize((W, H))


# ---------------------------------------------------------------- texte
def ajuste(texte: str, nom: str, variante: str | None, maxi: int, largeur: int) -> ImageFont.FreeTypeFont:
    f = police(nom, maxi, variante)
    l = f.getlength(texte)
    if l > largeur:
        f = police(nom, max(40, int(maxi * largeur / l)), variante)
    return f


def lignes_titre(lignes: list[str], st: dict, maxi: int) -> list[tuple[str, bool, ImageFont.FreeTypeFont]]:
    nom, variante = st['police']
    out = []
    for brut in lignes:
        accent = brut.startswith('*') and brut.endswith('*')
        texte = brut.strip('*')
        texte = texte.upper() if st['maj'] else texte
        out.append((texte, accent, ajuste(texte, nom, variante, maxi, W - 2 * 70)))
    return out


def hauteur_bloc(bloc) -> int:
    return sum(int(f.size * 1.02) for _, _, f in bloc)


def dessine_bloc(img: Image.Image, bloc, y: int, st: dict) -> int:
    """Dessine les lignes centrées à partir de y (haut du bloc) ; renvoie le bas du bloc."""
    ombre = Image.new('RGBA', img.size, (0, 0, 0, 0))
    texte = Image.new('RGBA', img.size, (0, 0, 0, 0))
    do, dt = ImageDraw.Draw(ombre), ImageDraw.Draw(texte)
    yy = y
    for t, accent, f in bloc:
        x = W / 2
        couleur = st['accent'] if accent else st['blanc']
        do.text((x, yy + f.size * 0.09), t, font=f, anchor='ma', fill=st['encre'],
                stroke_width=st['contour'], stroke_fill=st['encre'])
        dt.text((x, yy), t, font=f, anchor='ma', fill=couleur,
                stroke_width=st['contour'], stroke_fill=st['encre'])
        yy += int(f.size * 1.02)
    ombre = ombre.filter(ImageFilter.GaussianBlur(10 if st['contour'] else 16))
    a = ombre.getchannel('A').point(lambda v: int(v * st['ombre']))
    ombre.putalpha(a)
    img.alpha_composite(ombre)
    img.alpha_composite(texte)
    return yy


def voile(img: Image.Image, y0: int, y1: int, couleur: str, force: float) -> None:
    """Assombrit doucement la bande [y0, y1] (fondu sur les bords) pour la lisibilité du titre."""
    c = Image.new('RGBA', img.size, couleur)
    m = Image.new('L', img.size, 0)
    d = ImageDraw.Draw(m)
    marge = 220
    for y in range(max(0, y0 - marge), min(H, y1 + marge)):
        if y < y0:
            a = (y - (y0 - marge)) / marge
        elif y > y1:
            a = ((y1 + marge) - y) / marge
        else:
            a = 1
        d.line([(0, y), (W, y)], fill=int(255 * force * max(0, min(1, a)) ** 1.3))
    c.putalpha(m)
    img.alpha_composite(c)


def pastille(img: Image.Image, numero: int, st: dict, y: int = 262) -> None:
    """« ? L'ÉNIGME VRAIE · N°13 » centré en haut de la zone visible."""
    f_nom = police('PlayfairDisplay[wght].ttf', 34, 'Black')
    f_num = police('Inter[opsz,wght].ttf', 30, 'ExtraBold')
    nom, num = 'L’ÉNIGME VRAIE', f'N°{numero}'
    r = 30
    larg = 2 * r + 18 + f_nom.getlength(nom) + 22 + f_num.getlength(num) + 34
    x0 = int((W - larg) / 2)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0, y, x0 + larg, y + 2 * r + 16], radius=r + 8, fill=st['pastille'] + 'e0',
                        outline=st['or_'], width=3)
    cx, cy = x0 + 8 + r + 6, y + 8 + r
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill='#0b0c10', outline=st['or_'], width=3)
    d.text((cx, cy + 2), '?', font=police('PlayfairDisplay[wght].ttf', 46, 'Black'), anchor='mm', fill=st['or_'])
    d.ellipse([cx - 4, cy + 16, cx + 4, cy + 24], fill='#d63a2f')
    tx = cx + r + 18
    d.text((tx, cy + 1), nom, font=f_nom, anchor='lm', fill=st['or_'])
    d.text((tx + f_nom.getlength(nom) + 22, cy + 2), num, font=f_num, anchor='lm', fill='#ffffff')


def tampon(img: Image.Image, cx: int, cy: int, rot: float) -> None:
    """Tampon « HISTOIRE VRAIE » à l'encre rouge, comme les tampons des vidéos."""
    f = police('SpecialElite-Regular.ttf', 58)
    t = 'HISTOIRE VRAIE'
    lw = int(f.getlength(t)) + 60
    calque = Image.new('RGBA', (lw + 40, 140), (0, 0, 0, 0))
    d = ImageDraw.Draw(calque)
    rouge = (214, 58, 47, 255)
    d.rounded_rectangle([20, 20, 20 + lw, 120], radius=10, fill=(255, 246, 227, 235), outline=rouge, width=7)
    d.text((20 + lw / 2, 72), t, font=f, anchor='mm', fill=rouge)
    calque = calque.rotate(rot, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(calque, (int(cx - calque.width / 2), int(cy - calque.height / 2)))


# ---------------------------------------------------------------- couverture
def couverture(ep: str, dossier: Path) -> Path:
    cfg = EPISODES[ep]
    st = STYLES[cfg['style']]
    img = fond(ep, cfg, dossier).convert('RGBA')
    numero = int(ep.split('_')[0])

    haut = lignes_titre(cfg.get('haut', []), st, 150)
    bas = lignes_titre(cfg.get('bas', []), st, 160)
    y_haut = 372
    if haut:
        voile(img, 250, y_haut + hauteur_bloc(haut) + 40, st['voile'], 0.62)
    if bas:
        y_bas = cfg['bas_y']
        fin = y_bas + hauteur_bloc(bas) + (70 if cfg.get('sous') else 0)
        voile(img, y_bas - 20, fin + 20, st['voile'], 0.62)
    else:
        voile(img, 230, 340, st['voile'], 0.5)

    bas_titre = dessine_bloc(img, haut, y_haut, st) if haut else y_haut
    if bas:
        fin_bas = dessine_bloc(img, bas, cfg['bas_y'], st)
        if cfg.get('sous'):
            f = police('Inter[opsz,wght].ttf', 44, 'Bold')
            d = ImageDraw.Draw(img)
            d.text((W / 2, fin_bas + 22), cfg['sous'], font=f, anchor='ma', fill=st['blanc'],
                   stroke_width=3, stroke_fill=st['encre'])
    pastille(img, numero, st)
    if cfg.get('tampon'):
        x, y, rot = cfg['tampon']
        tampon(img, x, y if y is not None else bas_titre + 70, rot)

    sortie = SORTIE / ep / 'couverture.jpg'
    img.convert('RGB').save(sortie, quality=92)
    return sortie


def main() -> None:
    eps = sys.argv[1:] or list(EPISODES)
    with tempfile.TemporaryDirectory() as tmp:
        for ep in eps:
            if ep not in EPISODES:
                sys.exit(f'Épisode inconnu : {ep} (connus : {", ".join(EPISODES)})')
            print('✓', couverture(ep, Path(tmp)).relative_to(RACINE))


if __name__ == '__main__':
    main()
