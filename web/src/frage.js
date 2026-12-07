/*
	DAS FRAGEFENSTER AUF COVERRACCOON.COM (AI Raccoon).

	Uebernommen vom Fragefenster auf assecura.xyz und auf CoverRaccoon
	zugeschnitten. Die Antworten kommen von https://assecura.xyz/api/frage mit
	dem engen Katalog fuer CoverRaccoon: nur Onchain Cover, die Begriffe dazu
	und CoverRaccoon selbst. Hier wird nichts formuliert; angezeigt wird nur,
	was der Server aus dem Katalog schickt, und nur ueber textContent.

	Was hinausgeht: der Fragetext und die vorige Frage. Keine Wallet-Adresse,
	keine Sitzung, nichts aus dem Dashboard. Persoenliche Daten, Wallet-
	Adressen, private Schluessel und Seed Phrases fangen die Muster unten ab,
	dann geht nichts hinaus.

	Nur auf Deutsch, der Katalog ist deutsch; beim Wechsel auf Englisch
	verschwindet das Fenster. Wartet, solange die Hinweise vor dem Verbinden
	offen sind, und weicht auf dem Handy der Leiste des Dashboards.

	KEIN innerHTML: alles ueber createElement und textContent.
*/
import './frage.css';
import { SEED_WOERTER } from './seed-woerter.js';

const ENDPUNKT = 'https://assecura.xyz/api/frage';

(function () {
	var PERSOENLICH = [
		/[^\s@]+@[^\s@]+\.[^\s@]{2,}/,
		/(?:\+|00)\d[\d\s/().-]{7,}\d/,
		/\b0\d{2,4}[\s/-]?\d{3,}[\s-]?\d{2,}\b/,
		/\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}\b/i,
		/\b(?:polizz?e|polizzennummer|vertragsnummer|versicherungsnummer|vers\.?-?nr)\D{0,12}\d{4,}/i,
		/\b0x[0-9a-f]{40}\b/i, // Wallet-Adresse
		/\b(?:0x)?[0-9a-f]{64}\b/i, // privater Schluessel
		/\b(?:seed|mnemonic|recovery|wiederherstellungs)[\s-]*(?:phrase|words|woerter|wörter|satz)\b/i // Seed Phrase
	];
	var PERSOENLICH_ANTWORT = {
		id: 'persoenlich',
		text: 'Bitte gib hier keine persönlichen Daten und keine Wallet-Adresse ein, und niemals eine Seed Phrase oder einen privaten Schlüssel. Niemand von CoverRaccoon wird dich je danach fragen. Deine Nachricht wurde nicht gesendet.',
		links: []
	};
	var NICHT_DA = {
		id: 'nicht-verfuegbar',
		text: 'AI Raccoon ist gerade nicht erreichbar. Frag gern in der Telegram-Gruppe von CoverRaccoon nach.',
		links: [{ text: 'Telegram-Gruppe', href: 'https://t.me/+Y6GbY6W-nKYzODRk' }]
	};
	var ZU_VIELE = {
		id: 'zu-viele',
		text: 'Das waren viele Fragen auf einmal. Versuch es in einer Stunde wieder, oder frag in der Telegram-Gruppe von CoverRaccoon.',
		links: [{ text: 'Telegram-Gruppe', href: 'https://t.me/+Y6GbY6W-nKYzODRk' }]
	};
	var VORSCHLAEGE = ['Was ist ein Cover?', 'Ist ein Cover eine Versicherung?', 'Was zeigt CoverRaccoon an?', 'Wann werde ich erinnert?', 'Was ist Nexus Mutual?', 'Was ist ein Smart Contract?', 'Was ist die Grace Period?', 'Gibt es einen Selbstbehalt?', 'Kann ich mehrere Wallets überwachen?', 'Was ist das Wording?', 'Brauche ich NXM?', 'Ist die Anmeldung sicher?'];

	/* Dieselben einfarbigen Zeichen wie im Kontaktteil der Startseite. */
	var ZEICHEN = [
		[/^https:\/\/t\.me\//, 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z'],
		[/^mailto:/, 'M2 5h20v14H2V5zm2 2v.4l8 5.2 8-5.2V7H4zm16 2.8-8 5.2-8-5.2V17h16V9.8z']
	];
	function zeichen(href) {
		var z = ZEICHEN.filter(function (x) {
			return x[0].test(href);
		})[0];
		if (!z) return null;
		var ns = 'http://www.w3.org/2000/svg';
		var svg = document.createElementNS(ns, 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('focusable', 'false');
		svg.setAttribute('class', 'frage-weg-zeichen');
		var pfad = document.createElementNS(ns, 'path');
		pfad.setAttribute('d', z[1]);
		svg.append(pfad);
		return svg;
	}

	/* Das Raccoon-Zeichen mit dem Holo-Verlauf. Jede Kopie bekommt eine eigene Verlaufs-id. */
	var RACCOON = 'M401 223 L552 319 L870 319 L1021 223 L1058 285 L1105 578 L711 786 L317 578 L364 285 Z M432 518 L504 473 L552 473 L659 550 L532 613 L472 575 Z M990 518 L918 473 L870 473 L763 550 L890 613 L950 575 Z M669 662 L692 650 L730 650 L753 662 L748 695 L711 711 L674 695 Z';
	var raccoonNr = 0;
	function raccoon(klasse) {
		var ns = 'http://www.w3.org/2000/svg';
		var id = 'frage-holo-' + raccoonNr++;
		var svg = document.createElementNS(ns, 'svg');
		svg.setAttribute('viewBox', '287 185 848 631');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('focusable', 'false');
		svg.setAttribute('class', klasse);
		var defs = document.createElementNS(ns, 'defs');
		var verlauf = document.createElementNS(ns, 'linearGradient');
		verlauf.setAttribute('id', id);
		verlauf.setAttribute('x1', '317');
		verlauf.setAttribute('y1', '185');
		verlauf.setAttribute('x2', '1105');
		verlauf.setAttribute('y2', '816');
		verlauf.setAttribute('gradientUnits', 'userSpaceOnUse');
		['#7CFFEA', '#B98CFF', '#FF8CD9', '#FFD98C', '#7CFFEA'].forEach(function (farbe, i) {
			var stop = document.createElementNS(ns, 'stop');
			stop.setAttribute('offset', String(i / 4));
			stop.setAttribute('stop-color', farbe);
			verlauf.append(stop);
		});
		defs.append(verlauf);
		var pfad = document.createElementNS(ns, 'path');
		pfad.setAttribute('fill', 'url(#' + id + ')');
		pfad.setAttribute('fill-rule', 'evenodd');
		pfad.setAttribute('d', RACCOON);
		svg.append(defs, pfad);
		return svg;
	}

	function el(tag, klasse, text) {
		var x = document.createElement(tag);
		if (klasse) x.className = klasse;
		if (text) x.textContent = text;
		return x;
	}

	/* Die Zeile unten */
	var zeile = el('div', 'frage-zeile');
	var oeffner = el('button', 'frage-oeffner');
	oeffner.type = 'button';
	oeffner.setAttribute('aria-haspopup', 'dialog');
	oeffner.setAttribute('aria-label', 'AI Raccoon öffnen');
	/* Text und Pfeil zeigt nur die Leiste auf dem Handy, am Desktop ist es eine Kugel. */
	var pfeil = el('span', 'frage-oeffner-pfeil');
	(function () {
		var ns = 'http://www.w3.org/2000/svg';
		var svg = document.createElementNS(ns, 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('focusable', 'false');
		var pfad = document.createElementNS(ns, 'path');
		pfad.setAttribute('d', 'M12 19V5M5 12l7-7 7 7');
		svg.append(pfad);
		pfeil.append(svg);
	})();
	/*
		Ab und zu dehnt sich die Kugel zur Pille und zeigt einen kurzen Satz; in
		der Leiste (Handy, Tablet) blendet dieser Satz ueber den Text. Fuer
		Screenreader reicht der Name des Knopfs.
	*/
	var texte = el('span', 'frage-oeffner-texte');
	/* Vor dem Satz steht "AI:". */
	var spruch = el('span', 'frage-oeffner-spruch');
	spruch.setAttribute('aria-hidden', 'true');
	var ai = el('span', 'frage-ai');
	ai.append(el('span', 'frage-ai-i', 'AI'));
	var sprechText = el('span', 'frage-oeffner-spruch-text');
	spruch.append(ai, el('span', 'frage-ai-punkt', ':'), sprechText);
	texte.append(el('span', 'frage-oeffner-text', 'Frage AI Raccoon'), spruch);
	oeffner.append(raccoon('frage-zeichen'), texte, pfeil);
	zeile.append(oeffner);

	/* Das Fenster */
	var fenster = el('section', 'frage-fenster');
	fenster.setAttribute('role', 'dialog');
	fenster.setAttribute('aria-label', 'AI Raccoon');
	fenster.hidden = true;

	var kopf = el('div', 'frage-kopf');
	var titel = el('div', 'frage-titel');
	var marke = el('span', 'frage-marke');
	marke.append(raccoon('frage-marke-zeichen'));
	var name = el('div', 'frage-name');
	name.append(el('p', 'frage-name-titel', 'AI Raccoon'), el('p', 'frage-name-unter', 'Fragen zu Onchain Cover'));
	titel.append(marke, name);
	var zu = el('button', 'frage-zu');
	zu.type = 'button';
	zu.setAttribute('aria-label', 'Schließen');
	zu.append(el('span'));
	zu.title = 'Schließen und Unterhaltung beenden';
	/* Minimieren wie bei einem Programm am Desktop: das Fenster zieht sich in die Kugel zurueck, die Unterhaltung bleibt. */
	var runter = el('button', 'frage-runter');
	runter.type = 'button';
	runter.setAttribute('aria-label', 'Minimieren');
	runter.title = 'Minimieren';
	runter.append(el('span'));
	var knoepfe = el('div', 'frage-knoepfe');
	knoepfe.append(runter, zu);
	kopf.append(titel, knoepfe);

	var verlauf = el('div', 'frage-verlauf');
	verlauf.setAttribute('aria-live', 'polite');

	var start = el('div', 'frage-start');
	start.append(
		el(
			'p',
			'frage-erklaerung',
			'Hallo, ich bin AI Raccoon. Frag mich gern zu Onchain Cover, zu den Begriffen rund um DeFi und zu CoverRaccoon. Ob ein eigener Schaden gedeckt ist, entscheidet allein das Wording deines Covers.'
		)
	);
	var vorschlaege = el('div', 'frage-vorschlaege');
	/* Bei jedem Seitenaufruf vier andere Beispielfragen im Fenster; die uebrigen zeigt die Pille. */
	var GEMISCHT = VORSCHLAEGE.map(function (v) {
		return { v: v, z: Math.random() };
	})
		.sort(function (x, y) {
			return x.z - y.z;
		})
		.map(function (x) {
			return x.v;
		});
	/* Im angemeldeten Bereich Fragen zum Dashboard, sonst die allgemeinen. */
	var DASHBOARD_FRAGEN = ['Was bringt der Agent in Telegram?', 'Was heißt Cover zuordnen?', 'Was ist die Nettoposition?', 'Wie lange gilt die Quote?', 'Was ist der Health Factor?', 'Siehst du meine Positionen?'];
	var imDashboard = function () {
		return document.body.classList.contains('dashboard-mode');
	};
	var vorschlagsArt = null;
	function vorschlaegeFuellen() {
		var art = imDashboard() ? 'dashboard' : 'allgemein';
		if (art === vorschlagsArt) return;
		vorschlagsArt = art;
		vorschlaege.replaceChildren();
		(art === 'dashboard' ? DASHBOARD_FRAGEN.slice(0, 4) : GEMISCHT.slice(0, 4)).forEach(function (v) {
			var b = el('button', 'frage-vorschlag', v);
			b.type = 'button';
			b.addEventListener('click', function () {
				senden(v);
			});
			vorschlaege.append(b);
		});
	}
	vorschlaegeFuellen();
	start.append(vorschlaege);
	verlauf.append(start);

	/*
		Hinweis vor der ersten Frage. Erst nach "Verstanden" gehen Feld und
		Vorschlaege. Bewusst ein Hinweis (Art. 13 DSGVO) und keine Einwilligung:
		Rechtsgrundlage bleibt das berechtigte Interesse. Gemerkt wird nur
		"gelesen" im Browser, technisch notwendig fuer die gewuenschte Funktion.
	*/
	var HINWEIS_SCHLUESSEL = 'coverraccoon-frage-hinweis';
	var gelesen = false;
	try {
		gelesen = localStorage.getItem(HINWEIS_SCHLUESSEL) === '1';
	} catch (e) {}
	var hinweis = el('div', 'frage-hinweis');
	hinweis.append(el('p', 'frage-hinweis-titel', 'Kurz vorweg'));
	var hinweisText = el('p', '', 'Deine Frage geht ohne Angaben zu deiner Person und ohne deine Wallet an OpenAI, damit die passende Antwort ausgewählt wird. Gespeichert wird sie nicht. Bitte gib hier keine persönlichen Daten und keine Wallet-Adresse ein, und niemals eine Seed Phrase oder einen privaten Schlüssel. AI Raccoon stellt dir nie Fragen und fordert dich nie auf, etwas zu überweisen oder eine Transaktion zu signieren. ');
	var hinweisDs = el('a', '', 'Mehr im Datenschutz');
	hinweisDs.href = '/datenschutz#fragefenster';
	hinweisText.append(hinweisDs);
	var verstanden = el('button', 'frage-verstanden', 'Verstanden');
	verstanden.type = 'button';
	var wie = el('details', 'frage-wie');
	wie.append(
		el('summary', '', 'Wie funktioniert das?'),
		el('p', '', 'Ich formuliere keine eigenen Antworten. Ich wähle aus vorab geschriebenen und geprüften Texten. OpenAI hilft mir nur dabei, deine Frage dem passenden Text zuzuordnen.')
	);
	hinweis.append(hinweisText, wie, verstanden);

	var form = el('form', 'frage-form');
	var feld = el('input', 'frage-feld');
	feld.type = 'text';
	feld.maxLength = 300;
	feld.autocomplete = 'off';
	feld.placeholder = 'Frage AI Raccoon';
	feld.setAttribute('aria-label', 'Deine Frage');
	var los = el('button', 'frage-los');
	los.type = 'submit';
	los.setAttribute('aria-label', 'Frage senden');
	(function () {
		var ns = 'http://www.w3.org/2000/svg';
		var svg = document.createElementNS(ns, 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('focusable', 'false');
		var pfad = document.createElementNS(ns, 'path');
		pfad.setAttribute('d', 'M12 19V5M5 12l7-7 7 7');
		svg.append(pfad);
		los.append(svg);
	})();
	form.append(feld, los);

	/* Unten: AI Raccoon kann sich irren. Verbindlich ist das Wording des Covers. */
	var fuss = el('div', 'frage-fuss');
	var irrtum = el('p', 'frage-irrtum', 'AI Raccoon kann sich irren. Verbindlich ist allein das Wording des jeweiligen Covers. ');
	irrtum.append(el('strong', 'frage-slogan', 'Don’t trust, verify.'));
	var fussZeile = el('p', 'frage-fuss-zeile');
	var ds = el('a', '', 'Datenschutz');
	ds.href = '/datenschutz#fragefenster';
	var leeren = el('button', 'frage-leeren', 'Verlauf löschen');
	leeren.type = 'button';
	leeren.hidden = true;
	fussZeile.append(ds, leeren);
	fuss.append(irrtum, fussZeile);

	fenster.append(kopf, verlauf, form, fuss);

	/*
		VERSCHIEBEN. Am Kopf laesst sich das Fenster ziehen, nur auf breiten
		Bildschirmen; auf dem Handy bleibt es unten angedockt. Die Position gilt
		fuer die Sitzung (sessionStorage), auch auf den Unterseiten. Doppelklick
		auf den Kopf setzt sie zurueck.
	*/
	var ORT_SCHLUESSEL = 'coverraccoon-frage-ort';
	var breit = window.matchMedia('(min-width: 761px)');
	function ortLesen() {
		try {
			return JSON.parse(sessionStorage.getItem(ORT_SCHLUESSEL) || 'null');
		} catch (e) {
			return null;
		}
	}
	function ortSetzen(x, y, merken) {
		if (!breit.matches || x == null) {
			fenster.style.left = fenster.style.top = fenster.style.bottom = '';
			return;
		}
		var r = fenster.getBoundingClientRect();
		x = Math.max(8, Math.min(x, window.innerWidth - r.width - 8));
		y = Math.max(8, Math.min(y, window.innerHeight - r.height - 8));
		fenster.style.left = x + 'px';
		fenster.style.top = y + 'px';
		fenster.style.bottom = 'auto';
		if (merken) {
			try {
				sessionStorage.setItem(ORT_SCHLUESSEL, JSON.stringify({ x: x, y: y }));
			} catch (e) {}
		}
	}
	function ortAnwenden() {
		var o = ortLesen();
		ortSetzen(o && o.x, o && o.y, false);
	}
	kopf.title = 'Zum Verschieben ziehen';
	kopf.addEventListener('pointerdown', function (e) {
		if (!breit.matches || e.button !== 0 || e.target.closest('button, a')) return;
		var r = fenster.getBoundingClientRect();
		var dx = e.clientX - r.left;
		var dy = e.clientY - r.top;
		kopf.setPointerCapture(e.pointerId);
		fenster.classList.add('zieht');
		function weiter(ev) {
			ortSetzen(ev.clientX - dx, ev.clientY - dy, false);
		}
		function los_(ev) {
			kopf.removeEventListener('pointermove', weiter);
			kopf.removeEventListener('pointerup', los_);
			kopf.removeEventListener('pointercancel', los_);
			fenster.classList.remove('zieht');
			ortSetzen(ev.clientX - dx, ev.clientY - dy, true);
		}
		kopf.addEventListener('pointermove', weiter);
		kopf.addEventListener('pointerup', los_);
		kopf.addEventListener('pointercancel', los_);
		e.preventDefault();
	});
	kopf.addEventListener('dblclick', function (e) {
		if (e.target.closest('button, a')) return;
		try {
			sessionStorage.removeItem(ORT_SCHLUESSEL);
		} catch (x) {}
		ortSetzen(null);
	});
	window.addEventListener('resize', function () {
		if (!fenster.hidden) ortAnwenden();
	});

	function freigeben(an) {
		gelesen = an;
		hinweis.hidden = an;
		vorschlaege.hidden = !an;
		feld.disabled = !an;
		los.disabled = !an;
		feld.placeholder = an ? 'Frage AI Raccoon' : 'Bitte zuerst den Hinweis bestätigen';
	}
	start.insertBefore(hinweis, vorschlaege);
	freigeben(gelesen);
	verstanden.addEventListener('click', function () {
		try {
			localStorage.setItem(HINWEIS_SCHLUESSEL, '1');
		} catch (e) {}
		freigeben(true);
		feld.focus();
	});

	function oeffnen(still) {
		ruhe = true;
		merkeOffen(true);
		sprechWeg();
		fenster.hidden = false;
		ortAnwenden();
		document.documentElement.classList.add('frage-offen');
		var ausKugel = zeile.classList.contains('geparkt');
		zeile.classList.remove('geparkt', 'spricht');
		if (ausKugel) {
			zielSetzen();
			fenster.classList.add('kommt');
		}
		requestAnimationFrame(function () {
			fenster.classList.add('da');
		});
		if (still !== true) (gelesen ? feld : verstanden).focus();
	}
	/* Wohin das Fenster beim Minimieren schrumpft: zur Mitte der Kugel. */
	function zielSetzen() {
		var f = fenster.getBoundingClientRect();
		var o = oeffner.getBoundingClientRect();
		fenster.style.setProperty('--zu-x', Math.round(o.left + o.width / 2 - (f.left + f.width / 2)) + 'px');
		fenster.style.setProperty('--zu-y', Math.round(o.top + o.height / 2 - (f.top + f.height / 2)) + 'px');
	}
	var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
	function zuklappen(ende) {
		if (fenster.hidden || fenster.classList.contains('geht')) return;
		merkeOffen(false);
		function fertig() {
			fenster.classList.remove('da', 'geht', 'kommt');
			document.documentElement.classList.remove('frage-offen');
			fenster.hidden = true;
			if (ende) leer();
			geparkt();
			oeffner.focus();
		}
		if (ende || ruhig.matches) return fertig();
		zielSetzen();
		fenster.classList.add('geht');
		setTimeout(fertig, 280);
	}
	/* Ein Punkt an der Kugel zeigt: hier wartet eine minimierte Unterhaltung. */
	function geparkt() {
		var ja = eintraege.length > 0 && fenster.hidden;
		zeile.classList.toggle('geparkt', ja);
		oeffner.setAttribute('aria-label', ja ? 'AI Raccoon öffnen, Unterhaltung fortsetzen' : 'AI Raccoon öffnen');
	}
	fenster.addEventListener('animationend', function (e) {
		if (e.animationName === 'frage-hoch') fenster.classList.remove('kommt');
	});
	oeffner.addEventListener('click', function () {
		oeffnen();
	});
	zu.addEventListener('click', function () {
		zuklappen(true);
	});
	runter.addEventListener('click', function () {
		zuklappen(false);
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !fenster.hidden) zuklappen(false);
	});

	function blase(text, wer) {
		var b = el('div', 'frage-blase frage-' + wer);
		b.append(el('p', '', text));
		if (wer === 'assecura') {
			var reihe = el('div', 'frage-antwort');
			var bild = el('span', 'frage-avatar');
			bild.append(raccoon('frage-avatar-zeichen'));
			reihe.append(bild, b);
			verlauf.append(reihe);
			verlauf.scrollTop = verlauf.scrollHeight;
			return b;
		}
		verlauf.append(b);
		verlauf.scrollTop = verlauf.scrollHeight;
		return b;
	}
	/*
		Links in Antworten kommen vom Server. Erlaubt sind nur eigene Pfade auf
		coverraccoon.com und https-Adressen auf assecura.xyz, github.com/0xthaner
		und t.me; javascript:, data:, //host und alles andere ergibt keinen Link.
	*/
	var ERLAUBT = [/^\/(?!\/)[a-z0-9/#._-]*$/i, /^https:\/\/assecura\.xyz\/[a-z0-9/#._-]*$/i, /^https:\/\/github\.com\/0xthaner\/[a-z0-9/#._-]*$/i, /^https:\/\/t\.me\/[a-z0-9+_-]+$/i];
	function erlaubteAdresse(href) {
		var h = String(href || '');
		return ERLAUBT.some(function (r) {
			return r.test(h);
		})
			? h
			: null;
	}
	function zeigen(antwort, platz) {
		platz.textContent = '';
		platz.classList.remove('frage-wartet');
		platz.append(el('p', '', antwort.text));
		if (antwort.links && antwort.links.length) {
			var wege = el('div', 'frage-wege');
			antwort.links.forEach(function (l) {
				/* "frage:" ist eine Rueckfrage: der Knopf stellt die Frage dahinter. */
				if (/^frage:/.test(l.href)) {
					var k = el('button', 'frage-weg', l.text);
					k.type = 'button';
					k.addEventListener('click', function () {
						senden(l.href.slice(6));
					});
					wege.append(k);
					return;
				}
				/* Nur Adressen mit festem Schema und Host; alles andere wird kein Link (README CR-BROWSER-004). */
				var ziel = erlaubteAdresse(l.href);
				if (!ziel) return;
				var a = el('a', 'frage-weg');
				var z = zeichen(ziel);
				if (z) a.append(z);
				a.append(document.createTextNode(String(l.text || '')));
				a.href = ziel;
				if (/^https:/.test(ziel)) {
					a.target = '_blank';
					a.rel = 'noopener';
				}
				wege.append(a);
			});
			platz.append(wege);
		}
		if (antwort.test) platz.append(el('p', 'frage-test', 'Testmodus ohne KI: Zuordnung per Stichwort'));
		verlauf.scrollTop = verlauf.scrollHeight;
	}

	/*
		VERLAUF UEBER UNTERSEITEN. Fragen und Antworten bleiben fuer die Sitzung
		im Browser (sessionStorage), damit das Gespraech beim Wechsel auf eine
		andere Seite weitergeht. An uns geht davon nichts; mit dem Schliessen des
		Tabs ist es weg, "Verlauf löschen" leert es sofort.
	*/
	var VERLAUF_SCHLUESSEL = 'coverraccoon-frage-verlauf';
	var laeuft = false;
	var vorher = '';
	var gezeigt = []; /* schon gezeigte Fassungen, damit eine Wiederholung anders klingt */
	var eintraege = [];
	var offen = false;
	function sichern() {
		try {
			sessionStorage.setItem(VERLAUF_SCHLUESSEL, JSON.stringify({ eintraege: eintraege.slice(-60), vorher: vorher, gezeigt: gezeigt.slice(-40), offen: offen }));
		} catch (e) {}
	}
	function merkeOffen(an) {
		offen = an;
		if (eintraege.length) sichern();
	}
	function leer() {
		eintraege = [];
		gezeigt = [];
		vorher = '';
		try {
			sessionStorage.removeItem(VERLAUF_SCHLUESSEL);
		} catch (e) {}
		Array.prototype.slice.call(verlauf.children).forEach(function (k) {
			if (k !== start) k.remove();
		});
		start.hidden = false;
		leeren.hidden = true;
	}
	leeren.addEventListener('click', function () {
		leer();
		feld.focus();
	});

	/*
		Eine eingefuegte Seed Phrase: mindestens zwoelf Woerter, fast alle aus der
		BIP39-Liste. Normale Fragen, auch englische, kommen nie in die Naehe.
	*/
	function siehtNachSeed(text) {
		var w = String(text).toLowerCase().match(/[a-z]+/g) || [];
		if (w.length < 12) return false;
		var treffer = w.filter(function (x) {
			return SEED_WOERTER.has(x);
		}).length;
		return treffer >= 12 && treffer / w.length >= 0.75;
	}
	function senden(text) {
		text = String(text || '').trim();
		if (!text || laeuft || !gelesen) return;
		start.hidden = true;
		/* Sieht die Nachricht nach einer Seed Phrase oder einem privaten Schluessel aus, erscheint sie nicht einmal im Fenster. */
		var geheim = siehtNachSeed(text) || /\b(?:0x)?[0-9a-f]{64}\b/i.test(text);
		blase(geheim ? '••••••••••••' : text, 'besucher');
		feld.value = '';
		var platz = blase('Ich suche die passende Antwort.', 'assecura');
		platz.classList.add('frage-wartet');
		if (geheim || PERSOENLICH.some(function (r) {
			return r.test(text);
		})) {
			/* Die Frage mit persoenlichen Daten wird nicht gemerkt, nur der Hinweis. */
			eintraege.push({ wer: 'assecura', a: PERSOENLICH_ANTWORT });
			zeigen(PERSOENLICH_ANTWORT, platz);
			leeren.hidden = false;
			sichern();
			return;
		}
		laeuft = true;
		los.disabled = true;
		fetch(ENDPUNKT, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			body: JSON.stringify({ frage: text, vorher: vorher, kanal: 'coverraccoon', gezeigt: gezeigt })
		})
			.then(function (r) {
				if (r.status === 429) return ZU_VIELE;
				if (!r.ok) return NICHT_DA;
				return r.json();
			})
			.catch(function () {
				return NICHT_DA;
			})
			.then(function (a) {
				vorher = text;
				if (a && a.id && typeof a.fassung === 'number') gezeigt.push(a.id + ':' + a.fassung);
				zeigen(a, platz);
				eintraege.push({ wer: 'besucher', text: text }, { wer: 'assecura', a: { text: a.text, links: a.links, test: a.test } });
				leeren.hidden = false;
				sichern();
				laeuft = false;
				los.disabled = false;
				feld.focus();
			});
	}
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		senden(feld.value);
	});

	function wiederherstellen() {
		var d;
		try {
			d = JSON.parse(sessionStorage.getItem(VERLAUF_SCHLUESSEL) || 'null');
		} catch (e) {}
		if (!d || !Array.isArray(d.eintraege) || !d.eintraege.length) return false;
		eintraege = d.eintraege;
		vorher = typeof d.vorher === 'string' ? d.vorher : '';
		gezeigt = Array.isArray(d.gezeigt) ? d.gezeigt : [];
		start.hidden = true;
		leeren.hidden = false;
		eintraege.forEach(function (e) {
			if (e.wer === 'besucher' && typeof e.text === 'string') blase(e.text, 'besucher');
			else if (e.a && typeof e.a.text === 'string') zeigen(e.a, blase('', 'assecura'));
		});
		return !!d.offen;
	}

	/*
		Aufpoppen: zuerst nach 4 Sekunden, dann alle 18 Sekunden, je 6 Sekunden
		lang, hoechstens sechsmal pro Seite. Schluss, sobald jemand den Chat
		oeffnet.
	*/
	/*
		Die Pille spricht als AI Raccoon, deshalb Angebote statt Beispielfragen:
		"AI: Brauche ich NXM?" klaenge, als frage der Raccoon selbst.
	*/
	var ANGEBOTE = ['Frag mich, was ein Cover ist.', 'Ich erkläre dir Nexus Mutual.', 'Frag mich zur Grace Period.', 'Ich erklär dir Erinnerungen.', 'Frag mich zu Smart Contracts.', 'Ich erklär dir NXM.', 'Ich erklär dir das Wording.', 'Frag mich zum Selbstbehalt.'].map(function (v) {
		return [Math.random(), v];
	}).sort(function (x, y) {
		return x[0] - y[0];
	}).map(function (x) {
		return x[1];
	});
	var SPRUECHE = ['Hallo! Frag mich zu Covers.'].concat(ANGEBOTE);
	var SPRUECHE_DASHBOARD = ['Ich erklär dir das Dashboard.', 'Frag mich zur Zuordnung.', 'Ich erklär dir die Quote.', 'Frag mich zum Agenten.'];
	var spruch = function (nr) {
		var liste = imDashboard() ? SPRUECHE_DASHBOARD : SPRUECHE;
		return liste[nr % liste.length];
	};
	var WIE_OFT = 6;
	var ruhe = false;
	var mal = 0;
	var sprechUhr;
	/* Mit der Maus ueber der Kugel klappt sie zur Pille auf und zeigt eine Beispielfrage. */
	var maus = window.matchMedia('(hover: hover) and (min-width: 1100px)');
	var mausNr = 0;
	var mausUhr;
	oeffner.addEventListener('mouseenter', function () {
		if (!maus.matches || zeile.classList.contains('klein')) return;
		clearTimeout(mausUhr);
		clearTimeout(sprechUhr);
		if (zeile.classList.contains('spricht')) return;
		sprechText.textContent = zeile.classList.contains('geparkt') ? 'Unterhaltung fortsetzen' : spruch(mausNr++);
		zeile.classList.add('spricht');
	});
	oeffner.addEventListener('mouseleave', function () {
		if (!maus.matches) return;
		mausUhr = setTimeout(function () {
			zeile.classList.remove('spricht');
			if (!ruhe && mal < WIE_OFT) sprechUhr = setTimeout(sprechen, 12000);
		}, 350);
	});
	function sprechWeg() {
		clearTimeout(sprechUhr);
		zeile.classList.remove('spricht');
	}
	function sprechen() {
		if (ruhe || mal >= WIE_OFT) return;
		if (zeile.classList.contains('klein') || document.hidden) {
			sprechUhr = setTimeout(sprechen, 18000);
			return;
		}
		sprechText.textContent = spruch(mal++);
		zeile.classList.add('spricht');
		sprechUhr = setTimeout(function () {
			zeile.classList.remove('spricht');
			if (mal < WIE_OFT) sprechUhr = setTimeout(sprechen, 12000);
		}, 6000);
	}

	/*
		WANN DAS FENSTER DA IST. Nur bei deutscher Sprache, nicht solange die
		Hinweise vor dem Verbinden offen sind, und auf dem Handy nicht ueber der
		Leiste des Dashboards. Sprache und Ansicht wechseln ohne neues Laden,
		darum wird bei jeder Aenderung neu geprueft.
	*/
	var eingehaengt = false;
	var gross = window.matchMedia('(min-width: 1100px)');
	function passt() {
		if (!/^de\b/.test(document.documentElement.lang)) return false;
		if (document.body.classList.contains('overlay-open')) return false;
		return true;
	}
	function pruefen() {
		var ja = passt();
		if (ja && !eingehaengt) {
			eingehaengt = true;
			document.body.append(zeile, fenster);
			requestAnimationFrame(function () {
				zeile.classList.add('da');
			});
			/* War das Fenster auf der vorigen Seite offen, geht es am Desktop hier wieder auf. */
			if (wiederherstellen() && gelesen && breit.matches) oeffnen(true);
			else sprechUhr = setTimeout(sprechen, 4000);
			geparkt();
		}
		/* Im angemeldeten Bereich nur die kleine Kugel, unter 1100 px ueber der Navigation; sie poppt dort nicht von selbst auf. */
		zeile.classList.toggle('klein', document.body.classList.contains('dashboard-mode') && !gross.matches);
		vorschlaegeFuellen();
		document.documentElement.classList.toggle('mit-frage', ja);
		zeile.hidden = !ja;
		if (!ja) {
			sprechWeg();
			if (!fenster.hidden) {
				fenster.classList.remove('da');
				document.documentElement.classList.remove('frage-offen');
				fenster.hidden = true;
			}
		}
	}
	new MutationObserver(pruefen).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
	new MutationObserver(pruefen).observe(document.body, { attributes: true, attributeFilter: ['class'] });
	breit.addEventListener('change', pruefen);
	gross.addEventListener('change', pruefen);
	pruefen();
})();
