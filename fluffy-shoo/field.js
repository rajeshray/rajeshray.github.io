// The first page's field: tap the grass and the sheep run, two of the same size become one bigger.
// A toy with loose rules. The real ones are in the game.
(() => {
	const grass = document.getElementById("grass");
	const say = document.getElementById("say");
	const WIDTH = [0, 0.79, 0.88, 0.97, 1.08, 1.19, 1.32];
	const flock = [];
	let taps = 0;
	let bumps = 0;

	const unit = () => Math.max(66, Math.min(104, grass.clientWidth * 0.17));
	const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

	function put(s) {
		const u = unit();
		s.x = clamp(s.x, u * 0.6, grass.clientWidth - u * 0.6);
		s.y = clamp(s.y, 70 + u * 0.8, grass.clientHeight - 24);       // the words stand above them
		s.el.style.setProperty("--wide", u * WIDTH[s.size] + "px");
		s.el.style.transform = `translate(${s.x}px, ${s.y}px)`;
		s.el.style.zIndex = Math.round(s.y);
	}

	// Where a sheep stands as a part of the field, so it keeps its place when the field changes its size.
	function remember(s) {
		s.part = [s.x / grass.clientWidth, s.y / grass.clientHeight];
	}

	function place() {
		for (const s of flock) {
			s.x = s.part[0] * grass.clientWidth;
			s.y = s.part[1] * grass.clientHeight;
			s.el.style.transition = "none";
			put(s);
		}
		void grass.offsetWidth;
		for (const s of flock) s.el.style.transition = "";
	}

	function again(el, name) {
		el.classList.remove(name);
		void el.offsetWidth;
		el.classList.add(name);
	}

	function walk(s, x, y) {
		if (Math.abs(x - s.x) > 4) s.el.style.setProperty("--face", x > s.x ? 1 : -1);
		s.x = x;
		s.y = y;
		put(s);
		remember(s);
		again(s.el, "hop");
	}

	function shoo(x, y) {
		const u = unit();
		const ring = document.createElement("i");
		ring.className = "ring";
		ring.style.left = x + "px";
		ring.style.top = y + "px";
		ring.addEventListener("animationend", () => ring.remove());
		grass.append(ring);
		for (const s of flock) {
			const dx = s.x - x;
			const dy = s.y - u * 0.4 - y;
			const far = Math.hypot(dx, dy) || 1;
			if (far < u * 2.6) walk(s, s.x + (dx / far) * u * 1.9, s.y + (dy / far) * u * 1.9);
		}
		taps++;
		if (bumps === 0) say.textContent = taps < 2 ? "See? Now bump two of the same size." : "Two the same become one bigger.";
		setTimeout(bump, 330);
	}

	function bump() {
		const u = unit();
		for (let i = 0; i < flock.length; i++) {
			for (let k = i + 1; k < flock.length; k++) {
				const a = flock[i];
				const b = flock[k];
				const near = Math.hypot(a.x - b.x, (a.y - b.y) * 1.3);
				if (a.size === b.size && a.size < 6 && near < u * 0.95) {
					b.el.remove();
					flock.splice(k, 1);
					a.size++;
					a.el.querySelector("img").src = `pics/sheep_${a.size}.png`;
					put(a);
					again(a.el, "pop");
					bumps++;
					say.textContent = bumps < 3 ? "That was half the game already." : "The barn is in the real game.";
					setTimeout(arrive, 500);
					return;
				}
				if (near < u * 0.5) {                     // two different ones on the same spot step apart
					const side = a.x < b.x ? 1 : -1;
					a.x -= side * u * 0.3;
					b.x += side * u * 0.3;
					put(a);
					put(b);
					remember(a);
					remember(b);
				}
			}
		}
	}

	function arrive() {
		const el = document.createElement("div");
		el.className = "sheep";
		el.innerHTML = '<img src="pics/sheep_1.png" alt="">';
		const left = Math.random() < 0.5;
		const s = { el, size: 1, x: 0, y: grass.clientHeight * (0.45 + Math.random() * 0.45) };
		el.style.setProperty("--wide", unit() * WIDTH[1] + "px");
		el.style.transform = `translate(${left ? -80 : grass.clientWidth + 80}px, ${s.y}px)`;
		grass.append(el);
		void el.offsetWidth;
		flock.push(s);
		s.x = left ? -80 : grass.clientWidth + 80;
		walk(s, grass.clientWidth * (left ? 0.18 : 0.82), s.y);
	}

	for (const el of grass.querySelectorAll(".sheep")) {
		const at = getComputedStyle(el);
		const s = { el, size: +el.dataset.size, part: [at.getPropertyValue("--x") / 100, at.getPropertyValue("--y") / 100] };
		if (s.part[0] > 0.5) el.style.setProperty("--face", -1);
		el.style.left = el.style.top = 0;              // from here on only the transform places it
		flock.push(s);
	}
	place();
	new ResizeObserver(place).observe(grass);          // Safari can run this before the page has its layout
	say.textContent = "Go on, tap the grass.";

	grass.addEventListener("click", (e) => {
		const box = grass.getBoundingClientRect();
		shoo(e.clientX - box.left, e.clientY - box.top);
	});
})();

// Apple has no page for every country at once: the link in the page needs one that has the game (India).
// An iPhone opens its own App Store with the link without a country, and gets the right one by itself.
if (/iPhone|iPod/.test(navigator.userAgent)) document.getElementById("appstore").href = "https://apps.apple.com/app/id6852237340";
