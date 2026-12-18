"use strict"
// ---- solveur : 9 pièces dans un rectangle 8 lignes × 6 colonnes, sans case vide, retournements autorisés ----
const N = 8, M = 6;

const pieces = {
    1: [[1,1]],
    2: [[1,1,1],
        [0,1,0]],
    3: [[1,1,1,1,1]],
    4: [[1,1,1,1],
        [0,0,1,0]],
    5: [[1,1,1,1],
        [0,1,1,0]],
    6: [[1,1,0],
        [0,1,1],
        [0,0,1]],
    7: [[1,1,1],
        [0,1,1],
        [0,0,1]],
    8: [[1,1,1],
        [1,1,1],
        [0,1,0]],
    9: [[1,1,1,0],
        [0,1,1,1],
        [0,1,1,0]]
};

function tourner(m) { // rotation de 90°
    const h = m.length, w = m[0].length, r = [];
    for (let i = 0; i < w; i++) {
        r.push([]);
        for (let j = 0; j < h; j++) r[i].push(m[h - 1 - j][i]);
    }
    return r;
}

function miroir(m) { // retournement (symétrie gauche-droite)
    return m.map(l => [...l].reverse());
}

function orientations(m) { // toutes les formes distinctes : 4 rotations × (pièce + pièce retournée)
    const vus = new Set(), res = [];
    for (let cur of [m, miroir(m)]) {
        for (let k = 0; k < 4; k++) {
            const cle = JSON.stringify(cur);
            if (!vus.has(cle)) { vus.add(cle); res.push(cur); }
            cur = tourner(cur);
        }
    }
    return res;
}

const formes = {};
for (const p in pieces) formes[p] = orientations(pieces[p]);

function peutPoser(tab, forme, i, j) {
    for (let di = 0; di < forme.length; di++)
        for (let dj = 0; dj < forme[0].length; dj++)
            if (forme[di][dj]) {
                const x = i + di, y = j + dj;
                if (x < 0 || x >= N || y < 0 || y >= M || tab[x][y] !== 0) return false;
            }
    return true;
}

function poser(tab, forme, i, j, val) {
    for (let di = 0; di < forme.length; di++)
        for (let dj = 0; dj < forme[0].length; dj++)
            if (forme[di][dj]) tab[i + di][j + dj] = val;
}

function premiereLibre(tab) {
    for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++)
            if (tab[i][j] === 0) return [i, j];
    return null;
}

function symetriesGrille(tab) {
    const id = tab.map(l => [...l]);
    const h = tab.map(l => [...l].reverse());
    const v = [...tab].reverse().map(l => [...l]);
    const hv = [...tab].reverse().map(l => [...l].reverse());
    return [id, h, v, hv];
}

function cleCanonique(tab) {
    let minCle = null;
    for (const g of symetriesGrille(tab)) {
        const cle = g.map(l => l.join(",")).join(";");
        if (minCle === null || cle < minCle) minCle = cle;
    }
    return minCle;
}

function resoudre(tab, restantes, res, vues) {
    if (restantes.length === 0) {
        const cle = cleCanonique(tab);
        if (!vues.has(cle)) {
            vues.add(cle);
            res.push(tab.map(l => [...l]));
        }
        return;
    }
    const [i0, j0] = premiereLibre(tab);
    for (const p of restantes) {
        for (const forme of formes[p]) {
            const j = j0 - forme[0].indexOf(1); // la 1re case de la pièce tombe sur (i0, j0)
            if (!peutPoser(tab, forme, i0, j)) continue;
            poser(tab, forme, i0, j, +p);
            resoudre(tab, restantes.filter(q => q !== p), res, vues);
            poser(tab, forme, i0, j, 0); // retour arrière
        }
    }
}

// ---- Interface ----
const EPAIS = "3px solid var(--fg)", FIN = "1px solid rgba(60,30,10,.3)";
// Texture bois : un seul « plateau » de bois, découpé en pièces (veinage continu)
const svgBois = "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'>\
    <filter id='w' x='0' y='0' width='100%' height='100%'>\
        <feTurbulence type='fractalNoise' baseFrequency='0.005 0.13' numOctaves='4' seed='7'/>\
        <feColorMatrix values='0 0 0 0 0.30 0 0 0 0 0.16 0 0 0 0 0.05 1.7 0 0 0 -0.55'/>\
    </filter>\
    <rect width='400' height='400' fill='#c99a62'/>\
    <rect width='400' height='400' filter='url(#w)'/>\
</svg>";
const BOIS = 'url("data:image/svg+xml,' + encodeURIComponent(svgBois) + '")';
// Légère variation de teinte d'une pièce à l'autre
const teintes = ["", "rgba(255,230,170,.18)",
    "rgba(120,60,20,.22)", "rgba(255,210,150,.08)",
    "rgba(90,40,10,.15)", "rgba(255,240,200,.25)",
    "rgba(110,55,15,.10)", "rgba(255,200,130,.15)",
    "rgba(70,30,5,.20)", "rgba(255,225,165,.05)"];
const grille = document.getElementById("grille");
const info = document.getElementById("info");
const num = document.getElementById("num");
const prec = document.getElementById("prec");
const suiv = document.getElementById("suiv");
const flipHBtn = document.getElementById("flip-h");
const flipVBtn = document.getElementById("flip-v");
let sols = [], idx = 0, flipH = false, flipV = false;

grille.style.gridTemplateColumns = "repeat(" + M + ", 1fr)";

function transformerGrille(sol) {
    let g = sol.map(l => [...l]);
    if (flipV) g.reverse();
    if (flipH) g = g.map(l => [...l].reverse());
    return g;
}

function dessiner() {
    grille.innerHTML = "";
    const sol = sols.length ? transformerGrille(sols[idx]) : null;
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const b = document.createElement("button");
        b.className = "c";
        b.tabIndex = -1;
        if (sol) {
            // Contour épais autour de chaque pièce, trait fin à l'intérieur
            const id = sol[i][j];
            b.style.borderTop = i === 0 ? EPAIS : "0";
            b.style.borderLeft = j === 0 ? EPAIS : "0";
            b.style.borderRight = (j === M - 1 || sol[i][j + 1] !== id) ? EPAIS : FIN;
            b.style.borderBottom = (i === N - 1 || sol[i + 1][j] !== id) ? EPAIS : FIN;
            const t = teintes[id];
            b.style.backgroundImage = "linear-gradient(" + t + "," + t + "), " + BOIS;
            b.style.backgroundSize = "100% 100%, " + (M * 100) + "% " + (N * 100) + "%";
            b.style.backgroundPosition = "0 0, " + (j * 100 / (M - 1)) + "% " + (i * 100 / (N - 1)) + "%";
            b.style.backgroundOrigin = "border-box";
            b.style.backgroundClip = "border-box";
        }
        grille.appendChild(b);
    }
}

function afficher() {
    const n = sols.length;
    info.textContent = n === 0 ? "Aucune solution."
        : n + (n > 1 ? " solutions distinctes" : " solution distincte");
    num.textContent = n ? "Solution " + (idx + 1) + " / " + n : "";
    prec.disabled = suiv.disabled = n < 2;
    flipHBtn.disabled = flipVBtn.disabled = n === 0;
    flipHBtn.setAttribute("aria-pressed", String(flipH));
    flipVBtn.setAttribute("aria-pressed", String(flipV));
    dessiner();
}

suiv.onclick = () => { idx = (idx + 1) % sols.length; flipH = flipV = false; afficher(); };
prec.onclick = () => { idx = (idx - 1 + sols.length) % sols.length; flipH = flipV = false; afficher(); };
flipHBtn.onclick = () => { flipH = !flipH; afficher(); };
flipVBtn.onclick = () => { flipV = !flipV; afficher(); };

dessiner();
info.textContent = "Calcul en cours…";
setTimeout(() => {
    const tab = Array.from({ length: N }, () => Array(M).fill(0));
    const vues = new Set();
    resoudre(tab, Object.keys(pieces), sols, vues);
    afficher();
}, 30);
