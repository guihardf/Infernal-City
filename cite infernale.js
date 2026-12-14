"use strict"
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
function rotations(p){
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
        if (sym) return res;
    }
    return res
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
function resoudre(plateau, res) {
    for (let p= 1;p<10;p++) {
        if (!(p in plateau)) {
            for (let piece of rotations(p)){
                let flag = true;
                for (let i = 0;flag && i< 7;i++){
                    for(let j = 0;flag && j<7;j++){
                        if(plateau['tab'][i][j] == 0 && (i!=plateau['vide'][0] || j!=plateau['vide'][1])) {
                            const jp  = j-piece[0].indexOf(1);
                            if (jp+piece[0].length>7 || jp <0 || i+piece.length>7){
                                    flag = false;
                                    continue
                                }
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
                            flag = false;
                        }
                    }
                }
            }
        }
    }
    if (Object.keys(plateau).length == 11) res.push(plateau['tab'].map(l => [...l]));
}
let plateau = {};
for(let i = 0; i<4;i++) {
    for(let j = 0; j<3; j++) {
        affichage(i, j);
    }
}
affichage(3,3);
function affichage(i, j) {
    plateau['vide'] = [i, j];
    plateau['tab'] = Array(7).fill(null).map(() => Array(7).fill(0));
    const res = [];
    resoudre(plateau, res);
    console.log("pour la case vide " + i + j + " il y a : " + res.length +
        " solution" + (res.length > 1 ? "s." : "."));
}

