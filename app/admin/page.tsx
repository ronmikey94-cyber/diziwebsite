"use client";
import { useState, useEffect } from "react";
import type { ListingData, AmenityGroup, HouseRule } from "@/types/listing";

const EMPTY: ListingData = {
  id: "my-listing",
  name: "",
  description: "",
  propertyType: "Apartment",
  roomType: "Entire home",
  city: "",
  country: "",
  lat: undefined,
  lng: undefined,
  guestCount: 4,
  bedroomCount: 1,
  bedCount: 1,
  bathroomCount: 1,
  photos: [],
  amenityGroups: [{ title: "Amenities", amenities: [] }],
  host: { name: "", isSuperhost: false },
  rating: undefined,
  reviewCount: undefined,
  houseRules: [],
  checkInTime: "15:00",
  checkOutTime: "11:00",
};

export default function AdminPage() {
  const [data, setData] = useState<ListingData>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New photo URL input
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  // New amenity inputs (per group)
  const [newAmenity, setNewAmenity] = useState<string[]>([""]);

  // New rule input
  const [newRule, setNewRule] = useState("");

  // Load existing listing on mount
  useEffect(() => {
    fetch("/api/listing")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  // Sync newAmenity array length with groups
  useEffect(() => {
    setNewAmenity((prev) => {
      const next = [...prev];
      while (next.length < data.amenityGroups.length) next.push("");
      return next.slice(0, data.amenityGroups.length);
    });
  }, [data.amenityGroups.length]);

  function set<K extends keyof ListingData>(key: K, value: ListingData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function setHost<K extends keyof ListingData["host"]>(key: K, value: ListingData["host"][K]) {
    setData((d) => ({ ...d, host: { ...d.host, [key]: value } }));
  }

  // Photos
  function addPhoto() {
    if (!newPhotoUrl.trim()) return;
    set("photos", [...data.photos, { url: newPhotoUrl.trim(), caption: newPhotoCaption.trim() || undefined }]);
    setNewPhotoUrl("");
    setNewPhotoCaption("");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    try {
      const form = new FormData();
      files.forEach((f) => form.append("files", f));
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const { urls, error } = await res.json();
      if (error) throw new Error(error);
      set("photos", [...data.photos, ...urls.map((url: string) => ({ url }))]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }
  function removePhoto(i: number) {
    set("photos", data.photos.filter((_, idx) => idx !== i));
  }
  function movePhoto(i: number, dir: -1 | 1) {
    const arr = [...data.photos];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set("photos", arr);
  }

  // Amenities
  function addAmenity(gi: number) {
    const name = newAmenity[gi]?.trim();
    if (!name) return;
    const groups = data.amenityGroups.map((g, i) =>
      i === gi ? { ...g, amenities: [...g.amenities, { title: name }] } : g
    );
    set("amenityGroups", groups);
    setNewAmenity((prev) => prev.map((v, i) => (i === gi ? "" : v)));
  }
  function removeAmenity(gi: number, ai: number) {
    const groups = data.amenityGroups.map((g, i) =>
      i === gi ? { ...g, amenities: g.amenities.filter((_, idx) => idx !== ai) } : g
    );
    set("amenityGroups", groups);
  }
  function addAmenityGroup() {
    set("amenityGroups", [...data.amenityGroups, { title: "New Group", amenities: [] }]);
  }
  function removeAmenityGroup(gi: number) {
    set("amenityGroups", data.amenityGroups.filter((_, i) => i !== gi));
  }
  function renameGroup(gi: number, title: string) {
    set("amenityGroups", data.amenityGroups.map((g, i) => (i === gi ? { ...g, title } : g)));
  }

  // House rules
  function addRule() {
    if (!newRule.trim()) return;
    set("houseRules", [...data.houseRules, { title: newRule.trim() }]);
    setNewRule("");
  }
  function removeRule(i: number) {
    set("houseRules", data.houseRules.filter((_, idx) => idx !== i));
  }

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Save failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent bg-white";
  const labelCls = "block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1";

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Listing Editor</h1>
            <p className="text-sm text-gray-500 mt-0.5">Fill in your property details and save.</p>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm text-gray-600 hover:text-gray-900 underline">View site →</a>
            <button
              onClick={save}
              disabled={saving}
              className="px-5 py-2 bg-rose-500 text-white rounded-xl text-sm font-semibold hover:bg-rose-600 disabled:opacity-50 transition"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>

        {saved && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm font-medium">
            ✓ Saved! Changes are live on your site.
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* ── Basic Info ── */}
        <Section title="Basic Info">
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Listing Title</label>
              <input className={inputCls} value={data.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Cozy Beachfront Studio in Miami" />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea className={inputCls} rows={6} value={data.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe your place…" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Property Type</label>
                <select className={inputCls} value={data.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
                  {["Apartment","House","Villa","Cottage","Cabin","Studio","Loft","Condo","Townhouse","Other"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Room Type</label>
                <select className={inputCls} value={data.roomType} onChange={(e) => set("roomType", e.target.value)}>
                  {["Entire home","Private room","Shared room"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Location ── */}
        <Section title="Location">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>City</label>
              <input className={inputCls} value={data.city} onChange={(e) => set("city", e.target.value)} placeholder="Miami" />
            </div>
            <div>
              <label className={labelCls}>Country</label>
              <input className={inputCls} value={data.country} onChange={(e) => set("country", e.target.value)} placeholder="United States" />
            </div>
            <div>
              <label className={labelCls}>Latitude (optional)</label>
              <input className={inputCls} type="number" step="any" value={data.lat ?? ""} onChange={(e) => set("lat", e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="25.7617" />
            </div>
            <div>
              <label className={labelCls}>Longitude (optional)</label>
              <input className={inputCls} type="number" step="any" value={data.lng ?? ""} onChange={(e) => set("lng", e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="-80.1918" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">Coordinates are used for the embedded map. Right-click your property on Google Maps → "What's here?" to get them.</p>
        </Section>

        {/* ── Capacity ── */}
        <Section title="Capacity">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Max Guests", key: "guestCount" as const },
              { label: "Bedrooms", key: "bedroomCount" as const },
              { label: "Beds", key: "bedCount" as const },
              { label: "Bathrooms", key: "bathroomCount" as const },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className={labelCls}>{label}</label>
                <div className="flex items-center gap-2">
                  <button onClick={() => set(key, Math.max(1, (data[key] as number) - 1))} className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 hover:border-gray-900 transition flex-shrink-0">–</button>
                  <span className="text-center font-semibold text-gray-900 w-6">{data[key] as number}</span>
                  <button onClick={() => set(key, (data[key] as number) + 1)} className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 hover:border-gray-900 transition flex-shrink-0">+</button>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Photos ── */}
        <Section title={`Photos (${data.photos.length})`}>
          <div className="space-y-4">
            {/* Upload from computer */}
            <div>
              <label className={labelCls}>Upload from your computer</label>
              <label className={`flex items-center justify-center gap-3 border-2 border-dashed rounded-xl p-6 cursor-pointer transition ${uploading ? "border-rose-300 bg-rose-50" : "border-gray-300 hover:border-rose-400 hover:bg-rose-50/30"}`}>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <span className="text-2xl">{uploading ? "⏳" : "📁"}</span>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {uploading ? "Uploading…" : "Click to select photos"}
                  </p>
                  <p className="text-xs text-gray-400">JPG, PNG, WEBP — select multiple at once</p>
                </div>
              </label>
            </div>

            {/* Or paste URL */}
            <div>
              <label className={labelCls}>Or paste an image URL</label>
              <div className="flex gap-2">
                <input
                  className={inputCls + " flex-1"}
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPhoto()}
                  placeholder="https://…"
                />
                <input
                  className={inputCls + " w-36"}
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPhoto()}
                  placeholder="Caption (opt.)"
                />
                <button onClick={addPhoto} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition flex-shrink-0">
                  Add
                </button>
              </div>
            </div>

            {/* Photo grid */}
            {data.photos.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-2">No photos yet.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {data.photos.map((photo, i) => (
                  <div key={i} className="relative group rounded-xl overflow-hidden bg-gray-100 aspect-video">
                    <img src={photo.url} alt={photo.caption || `Photo ${i + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      {i > 0 && (
                        <button onClick={() => movePhoto(i, -1)} className="w-8 h-8 bg-white/80 rounded-full text-gray-900 font-bold hover:bg-white transition text-xs">←</button>
                      )}
                      <button onClick={() => removePhoto(i)} className="w-8 h-8 bg-red-500 rounded-full text-white font-bold hover:bg-red-600 transition text-xs">✕</button>
                      {i < data.photos.length - 1 && (
                        <button onClick={() => movePhoto(i, 1)} className="w-8 h-8 bg-white/80 rounded-full text-gray-900 font-bold hover:bg-white transition text-xs">→</button>
                      )}
                    </div>
                    {i === 0 && (
                      <span className="absolute top-2 left-2 bg-gray-900/70 text-white text-xs px-2 py-0.5 rounded-full">Cover</span>
                    )}
                    {photo.caption && (
                      <span className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-2 py-1 truncate">{photo.caption}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Section>

        {/* ── Amenities ── */}
        <Section title="Amenities">
          <div className="space-y-6">
            {data.amenityGroups.map((group, gi) => (
              <div key={gi} className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                <div className="flex items-center gap-2">
                  <input
                    className={inputCls + " flex-1 font-semibold"}
                    value={group.title}
                    onChange={(e) => renameGroup(gi, e.target.value)}
                    placeholder="Group name"
                  />
                  {data.amenityGroups.length > 1 && (
                    <button onClick={() => removeAmenityGroup(gi)} className="text-red-400 hover:text-red-600 text-xs px-2">Remove group</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.amenities.map((a, ai) => (
                    <span key={ai} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1 text-sm text-gray-700">
                      {a.title}
                      <button onClick={() => removeAmenity(gi, ai)} className="text-gray-400 hover:text-red-500 transition text-xs">✕</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    className={inputCls + " flex-1"}
                    value={newAmenity[gi] ?? ""}
                    onChange={(e) => setNewAmenity((prev) => prev.map((v, i) => (i === gi ? e.target.value : v)))}
                    onKeyDown={(e) => e.key === "Enter" && addAmenity(gi)}
                    placeholder="e.g. WiFi, Pool, Air conditioning…"
                  />
                  <button onClick={() => addAmenity(gi)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700 transition">Add</button>
                </div>
              </div>
            ))}
            <button onClick={addAmenityGroup} className="text-sm text-rose-500 hover:text-rose-700 font-medium transition">
              + Add amenity group
            </button>
          </div>
        </Section>

        {/* ── Host ── */}
        <Section title="Host Info">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Host Name</label>
              <input className={inputCls} value={data.host.name} onChange={(e) => setHost("name", e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label className={labelCls}>Profile Photo URL (optional)</label>
              <input className={inputCls} value={data.host.avatar ?? ""} onChange={(e) => setHost("avatar", e.target.value || undefined)} placeholder="https://…" />
            </div>
            <div>
              <label className={labelCls}>Member Since Year (optional)</label>
              <input className={inputCls} type="number" min="2008" max={new Date().getFullYear()} value={data.host.joinedYear ?? ""} onChange={(e) => setHost("joinedYear", e.target.value ? parseInt(e.target.value) : undefined)} placeholder="2020" />
            </div>
            <div className="flex items-center gap-3 pt-5">
              <input
                type="checkbox"
                id="superhost"
                checked={data.host.isSuperhost}
                onChange={(e) => setHost("isSuperhost", e.target.checked)}
                className="w-4 h-4 accent-rose-500"
              />
              <label htmlFor="superhost" className="text-sm font-medium text-gray-700">Superhost badge</label>
            </div>
          </div>
        </Section>

        {/* ── Ratings ── */}
        <Section title="Reviews (optional)">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Rating (0–5)</label>
              <input className={inputCls} type="number" step="0.01" min="0" max="5" value={data.rating ?? ""} onChange={(e) => set("rating", e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="4.93" />
            </div>
            <div>
              <label className={labelCls}>Number of Reviews</label>
              <input className={inputCls} type="number" min="0" value={data.reviewCount ?? ""} onChange={(e) => set("reviewCount", e.target.value ? parseInt(e.target.value) : undefined)} placeholder="128" />
            </div>
          </div>
        </Section>

        {/* ── House Rules ── */}
        <Section title="House Rules">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Check-in Time</label>
                <input className={inputCls} value={data.checkInTime ?? ""} onChange={(e) => set("checkInTime", e.target.value)} placeholder="15:00" />
              </div>
              <div>
                <label className={labelCls}>Check-out Time</label>
                <input className={inputCls} value={data.checkOutTime ?? ""} onChange={(e) => set("checkOutTime", e.target.value)} placeholder="11:00" />
              </div>
            </div>
            <div className="space-y-2">
              {data.houseRules.map((rule, i) => (
                <div key={i} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
                  <span className="flex-1 text-sm text-gray-700">{rule.title}</span>
                  <button onClick={() => removeRule(i)} className="text-gray-400 hover:text-red-500 text-sm transition">✕</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className={inputCls + " flex-1"}
                value={newRule}
                onChange={(e) => setNewRule(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addRule()}
                placeholder="e.g. No smoking, No pets, No parties…"
              />
              <button onClick={addRule} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700 transition">Add</button>
            </div>
          </div>
        </Section>

        {/* ── Save ── */}
        <div className="flex justify-end pb-8">
          <button
            onClick={save}
            disabled={saving}
            className="px-8 py-3 bg-rose-500 text-white rounded-xl font-semibold hover:bg-rose-600 disabled:opacity-50 transition"
          >
            {saving ? "Saving…" : "Save Listing"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
      <h2 className="text-base font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100">{title}</h2>
      {children}
    </div>
  );
}
