"use strict"
const N = 7;

// ---- solveur ----
const pieces = {
    1:[[1,1]],
    2:[[1,1,1],
     [0,1,0]],
    3:[[1,1,1,1,1]],
    4:[[1,1,1,1],
     [0,0,1,0]],
    5:[[1,1,1,1],
     [0,1,1,0]],
    6:[[1,1,0],
     [0,1,1],
     [0,0,1]],
    7:[[1,1,1],
     [0,1,1],
     [0,0,1]],
    8:[[1,1,1],
     [1,1,1],
     [0,1,0]],
    9:[[1,1,1,0],
     [0,1,1,1],
     [0,1,1,0]]
}
const cacheRot = {};   // seul ajout : on ne recalcule pas les rotations à chaque appel

function rotations(p){
    if (cacheRot[p]) return cacheRot[p];
    const res = [];
    let piece = pieces[p], h = piece.length, w = piece[0].length;
    res.push(piece);
    for(let n = 0;n<3;n++) {
        let sym = true;
        const p2 = Array();
        for (let i = 0; i<w; i++) {
            p2.push(Array());
            for (let j = 0; j < h; j++) {
                p2[i].push(piece[j][w-i-1]);
                if (sym && ((piece[j][i]) != piece[h-j-1][w-i-1])) sym = false;
            }
        }
        res.push(p2);
        [piece, h, w] = [p2, w, h];
        if (sym) break;
    }
    return cacheRot[p] = res;
}

function remplir(piece, p, plateau, i, jp, vider=false) {
    for (let di = 0; di < piece.length; di++) {
        for (let dj = 0; dj < piece[0].length; dj++) {
            if (piece[di][dj] == 1){
                plateau['tab'][i + di][jp + dj] = vider ? 0:p;
            }
        }
    }
}

function prochaine_vide(plateau) {
    for (let i = 0; i < N; i++){
        for(let j = 0; j < N; j++){
            if(plateau['tab'][i][j] == 0 && (i!=plateau['vide'][0] || j!=plateau['vide'][1])) {
                return {i, j};
            }
        }
    }
}

function resoudre(plateau, res) {
    for (let p= 1;p<10;p++) {
        if (!(p in plateau)) {
            for (let piece of rotations(p)){
                const {i, j} = prochaine_vide(plateau);
                const jp  = j-piece[0].indexOf(1);
                if (jp+piece[0].length>N || jp <0 || i+piece.length>N) continue;
                let flag = true;
                for(let di=0;flag && di<piece.length;di++) {
                    for(let dj=0;flag && dj<piece[0].length;dj++) {
                        if (piece[di][dj] == 1 && (plateau['tab'][i+di][jp+dj] != 0 ||
                            i+di == plateau['vide'][0] && jp+dj == plateau['vide'][1]))flag = false;
                    }
                }
                if (!flag) continue;
                plateau[p] = [i, jp];
                remplir(piece, p, plateau, i, jp);
                resoudre(plateau, res);
                remplir(piece, p, plateau, i, jp, true);
                delete plateau[p];
            }
        }
    }
    if (Object.keys(plateau).length == 11) res.push(plateau['tab'].map(l => [...l]));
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
const consigne = document.getElementById("consigne");
let vide = null, sols = [], idx = 0;

function dessiner() {
    grille.innerHTML = "";
    const sol = sols.length ? sols[idx] : null;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const b = document.createElement("button");
        b.className = "c";
        const estVide = vide && vide[0] === i && vide[1] === j;
        if (estVide) { b.classList.add("vide"); b.textContent = "✕"; }
        if (sol) {
            // Contour épais autour de chaque pièce (la case vide a le sien), trait fin à l'intérieur
            const id = sol[i][j];
            b.style.borderTop = i === 0 ? EPAIS : "0";
            b.style.borderLeft = j === 0 ? EPAIS : "0";
            b.style.borderRight = (j === 6 || sol[i][j + 1] !== id) ? EPAIS : FIN;
            b.style.borderBottom = (i === 6 || sol[i + 1][j] !== id) ? EPAIS : FIN;
            if (!estVide) {
                const t = teintes[id];
                b.style.backgroundImage = "linear-gradient(" + t + "," + t + "), " + BOIS;
                b.style.backgroundSize = "100% 100%, 700% 700%";
                b.style.backgroundPosition = "0 0, " + (j * 100 / 6) + "% " + (i * 100 / 6) + "%";
                b.style.backgroundOrigin = "border-box";
                b.style.backgroundClip = "border-box";
            }
        }
        b.onclick = () => choisir(i, j);
        grille.appendChild(b);
    }
}

function choisir(i, j) {
    vide = [i, j];
    sols = []; idx = 0;
    num.textContent = "";
    prec.disabled = suiv.disabled = true;
    consigne.textContent = "Cliquer sur une autre case pour changer la case vide.";
    info.textContent = "Calcul en cours…";
    dessiner();
    setTimeout(() => {
        const plateau = { vide: [i, j], tab: Array(N).fill(null).map(() => Array(N).fill(0)) };
        resoudre(plateau, sols);
        afficher();
    }, 30);
}

function afficher() {
    const n = sols.length;
    info.textContent = n === 0 ? "Aucune solution pour cette case vide."
        : n + (n > 1 ? " solutions possibles" : " solution possible");
    num.textContent = n ? "Solution " + (idx + 1) + " / " + n : "";
    prec.disabled = suiv.disabled = n < 2;
    dessiner();
}

suiv.onclick = () => { idx = (idx + 1) % sols.length; afficher(); };
prec.onclick = () => { idx = (idx - 1 + sols.length) % sols.length; afficher(); };
dessiner();