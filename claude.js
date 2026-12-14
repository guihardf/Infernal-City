"use strict"
const N = 7; // à vérifier : 48 cases de pièces + 1 case vide = 49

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

function orientations(m) { // toutes les formes distinctes (retournement inclus)
    const vus = new Set(), res = [];
    for (const base of m) {
        let cur = base;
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
                if (x < 0 || x >= N || y < 0 || y >= N || tab[x][y] !== 0) return false;
            }
    return true;
}

function poser(tab, forme, i, j, val) {
    for (let di = 0; di < forme.length; di++)
        for (let dj = 0; dj < forme[0].length; dj++)
            if (forme[di][dj]) tab[i + di][j + dj] = val;
}

function resoudre(tab, restantes) {
    if (restantes.length === 0) return true;

    // première case libre (ligne par ligne)
    let i0 = -1, j0 = -1;
    chercher: for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++)
            if (tab[i][j] === 0) { i0 = i; j0 = j; break chercher; }
    if (i0 === -1) return false;

    for (const p of restantes) {
        for (const forme of formes[p]) {
            const j = j0 - forme[0].indexOf(1); // la 1re case de la pièce tombe sur (i0, j0)
            if (!peutPoser(tab, forme, i0, j)) continue;
            poser(tab, forme, i0, j, p);
            if (resoudre(tab, restantes.filter(q => q != p))) return true;
            poser(tab, forme, i0, j, 0); // retour arrière
        }
    }
    return false;
}

const tab = Array.from({ length: N }, () => Array(N).fill(0));
tab[0][0] = -1; // case vide : marquée comme occupée pour qu'aucune pièce ne la couvre

if (resoudre(tab, Object.keys(pieces))) {
    for (const l of tab) console.log(l.map(v => v === -1 ? "." : v).join(""));
} else {
    console.log("Pas de solution");
}