// Tiny studio path tracer for sculta OBJ exports. No crates.
//   rustc --edition 2021 -O render.rs && ./render model.obj out.bmp light|dark width height
// Material comes from the object name suffix: _red _white _black _grey _gold.
use std::{env, fs, thread};

#[derive(Clone, Copy)]
struct V(f64, f64, f64);
impl std::ops::Add for V { type Output = V; fn add(self, o: V) -> V { V(self.0 + o.0, self.1 + o.1, self.2 + o.2) } }
impl std::ops::Sub for V { type Output = V; fn sub(self, o: V) -> V { V(self.0 - o.0, self.1 - o.1, self.2 - o.2) } }
impl std::ops::Mul<f64> for V { type Output = V; fn mul(self, s: f64) -> V { V(self.0 * s, self.1 * s, self.2 * s) } }
impl std::ops::Mul<V> for V { type Output = V; fn mul(self, o: V) -> V { V(self.0 * o.0, self.1 * o.1, self.2 * o.2) } }
fn dot(a: V, b: V) -> f64 { a.0 * b.0 + a.1 * b.1 + a.2 * b.2 }
fn cross(a: V, b: V) -> V { V(a.1 * b.2 - a.2 * b.1, a.2 * b.0 - a.0 * b.2, a.0 * b.1 - a.1 * b.0) }
fn norm(a: V) -> V { a * (1.0 / dot(a, a).sqrt()) }

struct Object { lo: [f64; 3], hi: [f64; 3], tris: Vec<[V; 3]>, albedo: V, gloss: f64 }

fn srgb(hex: u32) -> V {
    let c = |s: u32| (((hex >> s) & 255) as f64 / 255.0).powf(2.2);
    V(c(16), c(8), c(0))
}

fn load(path: &str) -> Vec<Object> {
    let (mut verts, mut objs): (Vec<V>, Vec<Object>) = (vec![], vec![]);
    for line in fs::read_to_string(path).expect("cannot read obj").lines() {
        let mut w = line.split_whitespace();
        match w.next() {
            Some("o") => {
                let name = w.next().unwrap_or("");
                let (hex, gloss) = match name.rsplit('_').next().unwrap() {
                    "red" => (0xd30005, 0.5), "black" => (0x1c1c1e, 0.6), "white" => (0xf2f2f2, 0.25),
                    "gold" => (0xd9a32b, 0.8), _ => (0x9e9ea0, 0.2),
                };
                objs.push(Object { lo: [f64::MAX; 3], hi: [f64::MIN; 3], tris: vec![], albedo: srgb(hex), gloss });
            }
            Some("v") => { let n: Vec<f64> = w.map(|x| x.parse().unwrap()).collect(); verts.push(V(n[0], n[1], n[2])); }
            Some("f") => {
                let ids: Vec<usize> = w.map(|x| x.split('/').next().unwrap().parse::<usize>().unwrap() - 1).collect();
                let o = objs.last_mut().expect("face before object");
                for i in 1..ids.len() - 1 {
                    let t = [verts[ids[0]], verts[ids[i]], verts[ids[i + 1]]];
                    for p in t { for (k, c) in [p.0, p.1, p.2].into_iter().enumerate() { o.lo[k] = o.lo[k].min(c); o.hi[k] = o.hi[k].max(c); } }
                    o.tris.push(t);
                }
            }
            _ => {}
        }
    }
    objs
}

/// Nearest hit: (distance, normal, object index)
fn hit(objs: &[Object], o: V, d: V) -> Option<(f64, V, usize)> {
    let (oa, da) = ([o.0, o.1, o.2], [d.0, d.1, d.2]);
    let mut best: Option<(f64, V, usize)> = None;
    for (i, ob) in objs.iter().enumerate() {
        let (mut near, mut far) = (0.0f64, best.map_or(f64::MAX, |b| b.0));
        for k in 0..3 {
            let (a, b) = ((ob.lo[k] - oa[k]) / da[k], (ob.hi[k] - oa[k]) / da[k]);
            near = near.max(a.min(b)); far = far.min(a.max(b));
        }
        if near > far + 1e-9 { continue; }
        for t in &ob.tris {
            let (e1, e2) = (t[1] - t[0], t[2] - t[0]);
            let p = cross(d, e2);
            let det = dot(e1, p);
            if det.abs() < 1e-12 { continue; }
            let s = o - t[0];
            let u = dot(s, p) / det;
            if !(0.0..=1.0).contains(&u) { continue; }
            let q = cross(s, e1);
            let v = dot(d, q) / det;
            if v < 0.0 || u + v > 1.0 { continue; }
            let dist = dot(e2, q) / det;
            if dist > 1e-4 && best.map_or(true, |b| dist < b.0) {
                let n = norm(cross(e1, e2));
                best = Some((dist, if dot(n, d) > 0.0 { n * -1.0 } else { n }, i));
            }
        }
    }
    best
}

struct Rng(u64);
impl Rng { fn f(&mut self) -> f64 { self.0 ^= self.0 << 13; self.0 ^= self.0 >> 7; self.0 ^= self.0 << 17; (self.0 >> 11) as f64 / (1u64 << 53) as f64 } }

fn unit(r: &mut Rng) -> V {
    let (z, a) = (r.f() * 2.0 - 1.0, r.f() * std::f64::consts::TAU);
    let s = (1.0 - z * z).sqrt();
    V(s * a.cos(), s * a.sin(), z)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let objs = load(&args[1]);
    let dark = args[3] == "dark";
    let (w, h): (usize, usize) = (args[4].parse().unwrap(), args[5].parse().unwrap());

    let bg = srgb(if dark { 0x111111 } else { 0xf5f5f5 });
    let (key_i, rim_i, sky) = if dark { (1.15, 1.3, 0.16) } else { (0.75, 0.35, 0.5) };
    let key = norm(V(-0.55, -0.45, 0.75));
    let rim = norm(V(0.3, 0.85, 0.4));

    let mut lo = V(f64::MAX, f64::MAX, f64::MAX);
    let mut hi = V(f64::MIN, f64::MIN, f64::MIN);
    for o in &objs {
        lo = V(lo.0.min(o.lo[0]), lo.1.min(o.lo[1]), lo.2.min(o.lo[2]));
        hi = V(hi.0.max(o.hi[0]), hi.1.max(o.hi[1]), hi.2.max(o.hi[2]));
    }
    let centre = (lo + hi) * 0.5;
    // Low, long-lens product-shot angle; back off until every corner is in frame.
    let back = norm(V(0.55, -1.0, 0.42));
    let right = norm(cross(back * -1.0, V(0.0, 0.0, 1.0)));
    let up = cross(right, back * -1.0);
    let ty = (26f64.to_radians() / 2.0).tan();
    let tx = ty * w as f64 / h as f64;
    let mut dist: f64 = 0.0;
    for i in 0..8 {
        let p = V(if i & 1 == 0 { lo.0 } else { hi.0 }, if i & 2 == 0 { lo.1 } else { hi.1 }, if i & 4 == 0 { lo.2 } else { hi.2 }) - centre;
        dist = dist.max(dot(p, back) + (dot(p, right).abs() / tx).max(dot(p, up).abs() / ty));
    }
    let eye = centre + back * (dist * 1.12);
    let pool = (hi - lo).0.max((hi - lo).1);

    let spp = 96;
    let pixel = |x: usize, y: usize, rng: &mut Rng| -> V {
        let mut sum = V(0.0, 0.0, 0.0);
        for _ in 0..spp {
            let sx = ((x as f64 + rng.f()) / w as f64 * 2.0 - 1.0) * tx;
            let sy = (1.0 - (y as f64 + rng.f()) / h as f64 * 2.0) * ty;
            let d = norm(back * -1.0 + right * sx + up * sy);
            let obj = hit(&objs, eye, d);
            let t_floor = if d.2 < -1e-6 { (lo.2 - eye.2) / d.2 } else { f64::MAX };
            let on_floor = obj.map_or(true, |o| t_floor < o.0);
            if on_floor && t_floor == f64::MAX { sum = sum + bg; continue; }
            let (p, n) = if on_floor { (eye + d * t_floor, V(0.0, 0.0, 1.0)) } else { let o = obj.unwrap(); (eye + d * o.0, o.1) };
            let p = p + n * 1e-3;
            let lit = |l: V, rng: &mut Rng| if dot(n, l) > 0.0 && hit(&objs, p, norm(l + unit(rng) * 0.22)).is_none() { dot(n, l) } else { 0.0 };
            let k = lit(key, rng);
            let amb_dir = norm(n + unit(rng));
            let amb = match hit(&objs, p, amb_dir) {
                None if amb_dir.2 > 0.0 => V(sky, sky, sky * 1.05),
                None => bg * 0.5,
                Some((t, _, i)) => objs[i].albedo * (sky * 0.45 * (t / (t + 0.5))),
            };
            sum = sum + if on_floor {
                // Shadow catcher: unlit floor is exactly the page colour, so the image has no edge.
                let open = key_i * dot(n, key) + sky;
                let got = key_i * k + if amb.0 >= sky { sky } else { amb.0 };
                let shade = 1.0 - (1.0 - got / open) * if dark { 0.9 } else { 0.55 };
                let r = p - centre;
                let glow = if dark { 1.0 + 2.2 * (-(r.0 * r.0 + r.1 * r.1) / (pool * pool * 0.22)).exp() } else { 1.0 };
                bg * (shade * glow)
            } else {
                let ob = &objs[obj.unwrap().2];
                let r = lit(rim, rng);
                let spec = |l: V, vis: f64| if vis > 0.0 { dot(n, norm(l - d)).max(0.0).powf(70.0) * ob.gloss } else { 0.0 };
                let shine = spec(key, k) * key_i + spec(rim, r) * rim_i;
                ob.albedo * (amb + V(1.0, 0.97, 0.93) * (k * key_i) + V(0.9, 0.93, 1.0) * (r * rim_i)) + V(shine, shine, shine)
            };
        }
        sum * (1.0 / spp as f64)
    };

    let threads = thread::available_parallelism().map_or(4, |n| n.get());
    let mut img = vec![V(0.0, 0.0, 0.0); w * h];
    thread::scope(|s| {
        // Deal 8-row chunks round-robin so every thread gets a share of the busy middle.
        let mut bands: Vec<Vec<(usize, &mut [V])>> = (0..threads).map(|_| Vec::new()).collect();
        for c in img.chunks_mut(w * 8).enumerate() { bands[c.0 % threads].push(c); }
        for (band, rows) in bands.into_iter().enumerate() {
            let pixel = &pixel;
            s.spawn(move || {
                let mut rng = Rng(0x9E3779B97F4A7C15 ^ (band as u64 + 1));
                for (chunk, slice) in rows {
                    for (i, px) in slice.iter_mut().enumerate() { *px = pixel(i % w, chunk * 8 + i / w, &mut rng); }
                }
            });
        }
    });

    // 24-bit BMP, rows bottom-up and padded to 4 bytes.
    let row = (w * 3 + 3) / 4 * 4;
    let mut out = vec![0u8; 54 + row * h];
    out[0..2].copy_from_slice(b"BM");
    let size = out.len() as u32;
    for (at, v) in [(2, size), (10, 54), (14, 40), (18, w as u32), (22, h as u32), (26, 1 | 24 << 16), (34, (row * h) as u32)] {
        out[at..at + 4].copy_from_slice(&v.to_le_bytes());
    }
    for y in 0..h {
        for x in 0..w {
            let c = img[y * w + x];
            let at = 54 + (h - 1 - y) * row + x * 3;
            for (k, v) in [c.2, c.1, c.0].into_iter().enumerate() { out[at + k] = (v.clamp(0.0, 1.0).powf(1.0 / 2.2) * 255.0).round() as u8; }
        }
    }
    fs::write(&args[2], out).expect("cannot write image");
}
