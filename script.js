/* ============================================
   ROCKET TRADE - Script principal
   Gestion du panier de maquettes
   Auteur : Sarah
   Date : Fevrier 2026
   ============================================ */

// ============================================
// 1. DONNEES DES MAQUETTES (nos 3 produits)
// ============================================

var maquettes = [
    {
        id: 1,
        nom: "Maquette Saturn V",
        prix: 29.99,
        image: "maquette_saturn.jpg",
        description: "Maquette de la fusee Saturn V, emblematique des missions lunaires Apollo."
    },
    {
        id: 2,
        nom: "Maquette SpaceX Starship",
        prix: 32.99,
        image: "maquette_starship.jpg",
        description: "Maquette du lanceur SpaceX Starship, au design moderne et futuriste."
    },
    {
        id: 3,
        nom: "Maquette NASA SLS",
        prix: 93.99,
        image: "maquette_SLS.jpg",
        description: "Modele de la fusee SLS (Space Launch System) pour les missions Artemis."
    }
];


// ============================================
// 2. GESTION DU PANIER (localStorage)
// ============================================

// Recuperer le panier depuis le localStorage
function obtenirPanier() {
    var panierTexte = localStorage.getItem("panier");
    if (panierTexte !== null) {
        return JSON.parse(panierTexte);
    }
    return [];
}

// Sauvegarder le panier dans le localStorage
function sauvegarderPanier(panier) {
    localStorage.setItem("panier", JSON.stringify(panier));
    mettreAJourCompteur();
}

// Ajouter une maquette au panier
function ajouterAuPanier(idMaquette) {
    var panier = obtenirPanier();

    // On cherche si la maquette est deja dans le panier
    var existe = false;
    for (var i = 0; i < panier.length; i++) {
        if (panier[i].id === idMaquette) {
            panier[i].quantite = panier[i].quantite + 1;
            existe = true;
            break;
        }
    }

    // Si la maquette n'est pas encore dans le panier
    if (existe === false) {
        panier.push({
            id: idMaquette,
            quantite: 1
        });
    }

    sauvegarderPanier(panier);
    afficherNotification("Maquette ajoutee au panier !");
}

// Supprimer une maquette du panier
function supprimerDuPanier(idMaquette) {
    var panier = obtenirPanier();
    var nouveauPanier = [];

    for (var i = 0; i < panier.length; i++) {
        if (panier[i].id !== idMaquette) {
            nouveauPanier.push(panier[i]);
        }
    }

    sauvegarderPanier(nouveauPanier);
    afficherPanier();
}

// Modifier la quantite (+1 ou -1)
function modifierQuantite(idMaquette, changement) {
    var panier = obtenirPanier();

    for (var i = 0; i < panier.length; i++) {
        if (panier[i].id === idMaquette) {
            panier[i].quantite = panier[i].quantite + changement;
            if (panier[i].quantite <= 0) {
                supprimerDuPanier(idMaquette);
                return;
            }
            break;
        }
    }

    sauvegarderPanier(panier);
    afficherPanier();
}

// Vider le panier
function viderPanier() {
    localStorage.removeItem("panier");
    mettreAJourCompteur();
}

// Trouver une maquette par son id
function trouverMaquette(idMaquette) {
    for (var i = 0; i < maquettes.length; i++) {
        if (maquettes[i].id === idMaquette) {
            return maquettes[i];
        }
    }
    return null;
}


// ============================================
// 3. COMPTEUR DU PANIER (dans la navbar)
// ============================================

function mettreAJourCompteur() {
    var panier = obtenirPanier();
    var totalArticles = 0;

    for (var i = 0; i < panier.length; i++) {
        totalArticles = totalArticles + panier[i].quantite;
    }

    var compteurs = document.querySelectorAll(".panier-compteur");
    for (var j = 0; j < compteurs.length; j++) {
        compteurs[j].textContent = totalArticles;
        if (totalArticles === 0) {
            compteurs[j].style.display = "none";
        } else {
            compteurs[j].style.display = "flex";
        }
    }
}


// ============================================
// 4. AFFICHAGE DU PANIER (page panier.html)
// ============================================

function afficherPanier() {
    var zonePanier = document.getElementById("zone-panier");
    if (zonePanier === null) {
        return;
    }

    var panier = obtenirPanier();

    // Panier vide
    if (panier.length === 0) {
        zonePanier.innerHTML = '<div class="panier-vide">' +
            '<div class="icone-vide">🛒</div>' +
            '<h2 style="background:none;">Votre panier est vide</h2>' +
            '<p style="text-align:center;">Decouvrez nos maquettes de fusees !</p>' +
            '<a href="maquette.html" class="bouton" style="margin-top:20px;">Voir les maquettes</a>' +
            '</div>';
        return;
    }

    // Construction du HTML
    var html = '<div class="panier-contenu">';
    var sousTotal = 0;

    for (var i = 0; i < panier.length; i++) {
        var maq = trouverMaquette(panier[i].id);
        if (maq !== null) {
            var prixLigne = maq.prix * panier[i].quantite;
            sousTotal = sousTotal + prixLigne;

            html += '<div class="panier-article">';
            html += '<img src="' + maq.image + '" alt="' + maq.nom + '">';
            html += '<div class="panier-article-info">';
            html += '<h3>' + maq.nom + '</h3>';
            html += '<div class="panier-article-prix">' + maq.prix.toFixed(2) + ' &euro;</div>';
            html += '</div>';
            html += '<div class="quantite-controle">';
            html += '<button onclick="modifierQuantite(' + maq.id + ', -1)">&minus;</button>';
            html += '<span>' + panier[i].quantite + '</span>';
            html += '<button onclick="modifierQuantite(' + maq.id + ', 1)">+</button>';
            html += '</div>';
            html += '<button class="bouton-supprimer" onclick="supprimerDuPanier(' + maq.id + ')" title="Supprimer">&#128465;</button>';
            html += '</div>';
        }
    }

    html += '</div>';

    // Resume
    var livraison = 4.99;
    var total = sousTotal + livraison;

    html += '<div class="panier-resume">';
    html += '<h3 style="color:white; margin-bottom:15px; background:none; padding:0;">Resume de la commande</h3>';
    html += '<div class="ligne-total"><span>Sous-total</span><span class="montant">' + sousTotal.toFixed(2) + ' &euro;</span></div>';
    html += '<div class="ligne-total"><span>Livraison</span><span class="montant">' + livraison.toFixed(2) + ' &euro;</span></div>';
    html += '<div class="ligne-total"><span>Total</span><span class="montant">' + total.toFixed(2) + ' &euro;</span></div>';
    html += '<div style="text-align:center; margin-top:20px;">';
    html += '<a href="paiement.html" class="bouton bouton-vert" style="width:100%; display:block; text-align:center;">Passer la commande</a>';
    html += '</div>';
    html += '</div>';

    zonePanier.innerHTML = html;
}


// ============================================
// 5. AFFICHAGE RESUME PAIEMENT
// ============================================

function afficherResumePaiement() {
    var zoneResume = document.getElementById("resume-commande");
    if (zoneResume === null) {
        return;
    }

    var panier = obtenirPanier();
    if (panier.length === 0) {
        window.location.href = "maquette.html";
        return;
    }

    var html = '<h3 style="color:white; margin-bottom:15px; background:none; padding:0;">Votre commande</h3>';
    var sousTotal = 0;

    for (var i = 0; i < panier.length; i++) {
        var maq = trouverMaquette(panier[i].id);
        if (maq !== null) {
            var prixLigne = maq.prix * panier[i].quantite;
            sousTotal = sousTotal + prixLigne;
            html += '<div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #333;">';
            html += '<span>' + maq.nom + ' x' + panier[i].quantite + '</span>';
            html += '<span style="color:#ff6b6b;">' + prixLigne.toFixed(2) + ' &euro;</span>';
            html += '</div>';
        }
    }

    var livraison = 4.99;
    var total = sousTotal + livraison;

    html += '<div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #333;">';
    html += '<span>Livraison</span><span style="color:#ff6b6b;">' + livraison.toFixed(2) + ' &euro;</span></div>';

    html += '<div style="display:flex; justify-content:space-between; padding:15px 0; font-size:1.3em; font-weight:bold;">';
    html += '<span>Total</span><span style="color:#ff6b6b;">' + total.toFixed(2) + ' &euro;</span></div>';

    zoneResume.innerHTML = html;
}


// ============================================
// 6. VALIDATION DU PAIEMENT (simulation)
// ============================================

function validerPaiement(event) {
    event.preventDefault();

    var titulaire = document.getElementById("titulaire").value;
    var numeroCarte = document.getElementById("numero-carte").value;
    var expiration = document.getElementById("expiration").value;
    var cvv = document.getElementById("cvv").value;

    if (titulaire === "" || numeroCarte === "" || expiration === "" || cvv === "") {
        afficherNotification("Veuillez remplir tous les champs !");
        return;
    }

    if (numeroCarte.replace(/\s/g, "").length !== 16) {
        afficherNotification("Le numero de carte doit contenir 16 chiffres !");
        return;
    }

    if (cvv.length !== 3) {
        afficherNotification("Le CVV doit contenir 3 chiffres !");
        return;
    }

    // Paiement simule : on vide le panier et on redirige
    viderPanier();
    window.location.href = "confirmation.html";
}

// Mise a jour en temps reel de la carte bancaire visuelle
function mettreAJourCarteVisuelle() {
    var titulaire = document.getElementById("titulaire");
    var numeroCarte = document.getElementById("numero-carte");
    var expiration = document.getElementById("expiration");

    if (titulaire) {
        titulaire.addEventListener("input", function() {
            var affichage = document.getElementById("carte-titulaire");
            if (affichage) {
                affichage.textContent = this.value || "VOTRE NOM";
            }
        });
    }

    if (numeroCarte) {
        numeroCarte.addEventListener("input", function() {
            var valeur = this.value.replace(/\s/g, "").replace(/\D/g, "");
            var formate = "";
            for (var i = 0; i < valeur.length && i < 16; i++) {
                if (i > 0 && i % 4 === 0) {
                    formate += " ";
                }
                formate += valeur[i];
            }
            this.value = formate;

            var affichage = document.getElementById("carte-numero");
            if (affichage) {
                affichage.textContent = formate || "•••• •••• •••• ••••";
            }
        });
    }

    if (expiration) {
        expiration.addEventListener("input", function() {
            var valeur = this.value.replace(/\D/g, "");
            if (valeur.length >= 2) {
                this.value = valeur.substring(0, 2) + "/" + valeur.substring(2, 4);
            }
            var affichage = document.getElementById("carte-expiration");
            if (affichage) {
                affichage.textContent = this.value || "MM/AA";
            }
        });
    }
}


// ============================================
// 7. NOTIFICATION (message temporaire)
// ============================================

function afficherNotification(message) {
    var notif = document.createElement("div");
    notif.textContent = message;
    notif.style.position = "fixed";
    notif.style.top = "80px";
    notif.style.right = "20px";
    notif.style.backgroundColor = "#16a34a";
    notif.style.color = "white";
    notif.style.padding = "15px 25px";
    notif.style.borderRadius = "8px";
    notif.style.zIndex = "9999";
    notif.style.fontWeight = "bold";
    notif.style.boxShadow = "0 4px 20px rgba(0,0,0,0.3)";
    notif.style.transition = "opacity 0.5s";

    document.body.appendChild(notif);

    setTimeout(function() {
        notif.style.opacity = "0";
        setTimeout(function() {
            document.body.removeChild(notif);
        }, 500);
    }, 2000);
}


// ============================================
// 8. INITIALISATION AU CHARGEMENT
// ============================================

document.addEventListener("DOMContentLoaded", function() {
    mettreAJourCompteur();
    afficherPanier();
    afficherResumePaiement();
    mettreAJourCarteVisuelle();
});
