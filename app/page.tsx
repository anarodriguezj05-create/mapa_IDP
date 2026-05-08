'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

const ADMIN_EMAILS = ['ana.rodriguezj05@gmail.com'];

const categories = [
  'Todos',
  'Materiales',
  'Ferretería',
  'Pinturas',
  'Acabados',
  'Rodamientos',
  'Electrónica',
  'Corte láser',
  'Impresión 3D',
  'CNC',
  'Maderas',
  'Metales',
  'Textiles',
  'Cuero',
];

const initialPlaces = [
  {
    id: 'homecenter-industriales',
    name: 'Homecenter Av. Los Industriales',
    category: 'Ferretería',
    address: 'Cra. 49 #14-135, Medellín',
    lat: 6.2125,
    lng: -75.5747,
    rating: 4.7,
    reviews: 86,
    price: '$$ Precio moderado',
    schedule: 'Lun - Sáb · 7:00 a.m. - 8:00 p.m.',
    services: ['Ferretería', 'Maderas', 'Herramientas', 'Pinturas'],
    description:
      'Proveedor amplio para materiales, herramientas, pinturas y soluciones generales de prototipado.',
    comments: [
      {
        id: 'c1',
        email: 'estudiante@eafit.edu.co',
        rating: 5,
        text: 'Muy útil para resolver rápido materiales y herramientas.',
      },
    ],
  },
  {
    id: 'rodamay',
    name: 'Rodamay E.U.',
    category: 'Rodamientos',
    address: 'Cra. 45 #51-07, Medellín',
    lat: 6.2509,
    lng: -75.5637,
    rating: 4.6,
    reviews: 32,
    price: '$$ Precio moderado',
    schedule: 'Horario por confirmar',
    services: ['Rodamientos', 'Ejes', 'Retenedores', 'Transmisión'],
    description: 'Proveedor útil para rodamientos y sistemas de movimiento.',
    comments: [
      {
        id: 'c2',
        email: 'estudiante@eafit.edu.co',
        rating: 4,
        text: 'Ideal ir con referencias exactas.',
      },
    ],
  },
  {
    id: 'pinturas-icelltex',
    name: 'Pinturas Icelltex',
    category: 'Pinturas',
    address: 'Carrera 43G #25A-42, Medellín',
    lat: 6.2292,
    lng: -75.5742,
    rating: 4.7,
    reviews: 24,
    price: '$$ Precio moderado',
    schedule: 'Horario por confirmar',
    services: ['Pinturas', 'Barnices', 'Acabados', 'Masillas'],
    description:
      'Proveedor especializado en acabados y pinturas para prototipos.',
    comments: [
      {
        id: 'c3',
        email: 'estudiante@eafit.edu.co',
        rating: 5,
        text: 'Muy bueno para acabados finales.',
      },
    ],
  },
];

function Stars({ rating }) {
  return (
    <span className="tracking-[1px] text-[#f6bd16]">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i}>{i < Math.round(rating) ? '★' : '☆'}</span>
      ))}
    </span>
  );
}

function loadLeaflet() {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

function getCategoryIcon(category) {
  const icons = {
    Materiales: '◆',
    Ferretería: '▣',
    Pinturas: '◉',
    Acabados: '✱',
    Rodamientos: '◎',
    Electrónica: '⚡',
    'Corte láser': '✦',
    'Impresión 3D': '●',
    CNC: '✺',
    Maderas: '▰',
    Metales: '⬢',
    Textiles: '✿',
    Cuero: '◒',
  };

  return icons[category] || '✱';
}

function randomMedellinPosition() {
  return {
    lat: 6.2442 + (Math.random() - 0.5) * 0.08,
    lng: -75.5812 + (Math.random() - 0.5) * 0.08,
  };
}

export default function Home() {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef([]);

  const [places, setPlaces] = useState(initialPlaces);
  const [pending, setPending] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(initialPlaces[0]);
  const [tab, setTab] = useState('explorar');
  const [category, setCategory] = useState('Todos');
  const [query, setQuery] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [saved, setSaved] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState(5);

  const isAdmin = ADMIN_EMAILS.includes(userEmail);

  const [form, setForm] = useState({
    name: '',
    category: 'Materiales',
    address: '',
    price: '$$ Precio moderado',
    schedule: '',
    services: '',
    description: '',
  });

  useEffect(() => {
    const savedPlaces = localStorage.getItem('mapa_places');
    const savedPending = localStorage.getItem('mapa_pending');
    const savedItems = localStorage.getItem('mapa_saved');
    const savedEmail = localStorage.getItem('mapa_user_email');

    if (savedPlaces) {
      const parsed = JSON.parse(savedPlaces);
      setPlaces(parsed);
      setSelectedPlace(parsed[0]);
    }

    if (savedPending) setPending(JSON.parse(savedPending));
    if (savedItems) setSaved(JSON.parse(savedItems));
    if (savedEmail) setUserEmail(savedEmail);
  }, []);

  useEffect(() => {
    localStorage.setItem('mapa_places', JSON.stringify(places));
  }, [places]);

  useEffect(() => {
    localStorage.setItem('mapa_pending', JSON.stringify(pending));
  }, [pending]);

  useEffect(() => {
    localStorage.setItem('mapa_saved', JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    localStorage.setItem('mapa_user_email', userEmail);
  }, [userEmail]);

  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      const text = `${place.name} ${place.category} ${
        place.address
      } ${place.services?.join(' ')}`.toLowerCase();

      return (
        text.includes(query.toLowerCase()) &&
        (category === 'Todos' || place.category === category)
      );
    });
  }, [places, query, category]);

  useEffect(() => {
    async function initMap() {
      if (!mapRef.current || leafletMapRef.current) return;

      const L = await loadLeaflet();

      leafletMapRef.current = L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: true,
      }).setView([6.2442, -75.5812], 12);

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        { maxZoom: 20 }
      ).addTo(leafletMapRef.current);
    }

    initMap();
  }, []);

  useEffect(() => {
    async function renderMarkers() {
      if (!leafletMapRef.current) return;

      const L = await loadLeaflet();

      markersRef.current.forEach((marker) =>
        leafletMapRef.current.removeLayer(marker)
      );

      markersRef.current = [];

      filteredPlaces.forEach((place) => {
        const isSelected = selectedPlace?.id === place.id;

        const icon = L.divIcon({
          className: '',
          html: `
            <div style="
              width:${isSelected ? '52px' : '42px'};
              height:${isSelected ? '52px' : '42px'};
              background:${isSelected ? '#000' : '#fff'};
              color:${isSelected ? '#fff' : '#000'};
              border:4px solid #fff;
              border-radius:50% 50% 50% 10px;
              transform:rotate(-45deg);
              display:flex;
              align-items:center;
              justify-content:center;
              box-shadow:0 16px 35px rgba(0,0,0,.28);
              font-size:${isSelected ? '23px' : '18px'};
              font-weight:900;
            ">
              <span style="transform:rotate(45deg);">
                ${getCategoryIcon(place.category)}
              </span>
            </div>
          `,
          iconSize: [52, 52],
          iconAnchor: [26, 52],
        });

        const marker = L.marker([place.lat, place.lng], { icon }).addTo(
          leafletMapRef.current
        );

        marker.on('click', () => {
          setSelectedPlace(place);
          setTab('detalle');
          leafletMapRef.current.flyTo([place.lat, place.lng], 16);
        });

        markersRef.current.push(marker);
      });
    }

    renderMarkers();
  }, [filteredPlaces, selectedPlace]);

  function loginSimulado() {
    const email = prompt('Escribe tu correo de Google:');
    if (!email) return;
    setUserEmail(email.trim());
  }

  function logout() {
    setUserEmail('');
  }

  function submitProvider(e) {
    e.preventDefault();

    if (!form.name || !form.address) {
      alert('Completa mínimo nombre y dirección.');
      return;
    }

    const position = randomMedellinPosition();

    const newProvider = {
      id: `pending-${Date.now()}`,
      name: form.name,
      category: form.category,
      address: form.address,
      lat: position.lat,
      lng: position.lng,
      rating: 4,
      reviews: 1,
      price: form.price,
      schedule: form.schedule || 'Horario por confirmar',
      services: form.services
        ? form.services
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [form.category],
      description: form.description || 'Sin descripción.',
      status: 'pending',
      comments: [],
    };

    setPending([newProvider, ...pending]);

    setForm({
      name: '',
      category: 'Materiales',
      address: '',
      price: '$$ Precio moderado',
      schedule: '',
      services: '',
      description: '',
    });

    setTab('pendientes');
  }

  function approveProvider(place) {
    if (!isAdmin) return;

    const approved = {
      ...place,
      id: `approved-${Date.now()}`,
    };

    setPlaces([approved, ...places]);
    setPending(pending.filter((item) => item.id !== place.id));
  }

  function rejectProvider(place) {
    if (!isAdmin) return;

    setPending(pending.filter((item) => item.id !== place.id));
  }

  function addComment(e) {
    e.preventDefault();

    if (!userEmail) {
      alert('Debes entrar con tu correo para comentar.');
      return;
    }

    if (!commentText.trim()) {
      alert('Escribe un comentario.');
      return;
    }

    const newComment = {
      id: `comment-${Date.now()}`,
      email: userEmail,
      rating: Number(commentRating),
      text: commentText.trim(),
    };

    const updatedPlaces = places.map((place) => {
      if (place.id !== selectedPlace.id) return place;

      const updatedComments = [...(place.comments || []), newComment];

      return {
        ...place,
        comments: updatedComments,
        reviews: updatedComments.length,
        rating:
          updatedComments.reduce((sum, item) => sum + Number(item.rating), 0) /
          updatedComments.length,
      };
    });

    const updatedSelectedPlace = updatedPlaces.find(
      (place) => place.id === selectedPlace.id
    );

    setPlaces(updatedPlaces);
    setSelectedPlace(updatedSelectedPlace);
    setCommentText('');
    setCommentRating(5);
  }

  function openGoogleMaps(place) {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        place.address
      )}`,
      '_blank'
    );
  }

  function toggleSave(id) {
    setSaved(
      saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]
    );
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-black">
      <header className="sticky top-0 z-50 flex h-[86px] items-center justify-between border-b border-neutral-200 bg-[#fbfaf7]/95 px-7 backdrop-blur lg:px-10">
        <div className="flex items-center gap-5">
          <div className="text-[34px] font-black tracking-[-0.08em]">MAPA*</div>

          <div className="hidden h-10 w-px bg-neutral-300 md:block" />

          <p className="hidden max-w-[250px] text-sm leading-tight md:block">
            Materiales, Aliados,
            <br />
            Proveedores y Apoyos para IDP.
          </p>

          <nav className="ml-10 hidden items-center gap-3 lg:flex">
            {['explorar', 'agregar', 'pendientes', 'nosotros'].map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`rounded-full px-5 py-3 text-sm font-medium capitalize transition ${
                  tab === item
                    ? 'bg-black text-white shadow-lg'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {userEmail ? (
            <button
              onClick={logout}
              className="rounded-[14px] bg-black px-5 py-3 text-sm font-bold text-white"
            >
              {isAdmin ? 'Admin ✓' : 'Salir'}
            </button>
          ) : (
            <button
              onClick={loginSimulado}
              className="rounded-[14px] bg-black px-5 py-3 text-sm font-bold text-white"
            >
              Entrar con Google
            </button>
          )}
        </div>
      </header>

      <section className="grid min-h-[calc(100vh-86px)] lg:grid-cols-[430px_1fr]">
        <aside className="max-h-[calc(100vh-86px)] overflow-y-auto border-r border-neutral-200 bg-white p-6 lg:p-8">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar materiales, talleres..."
            className="h-[52px] w-full rounded-[16px] border border-neutral-200 px-4 text-sm outline-none focus:border-black"
          />

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`whitespace-nowrap rounded-full px-5 py-3 text-sm ${
                  category === item
                    ? 'bg-black font-bold text-white'
                    : 'bg-neutral-100'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {tab === 'explorar' && (
            <div className="mt-8 space-y-3">
              {filteredPlaces.map((place) => (
                <button
                  key={place.id}
                  onClick={() => {
                    setSelectedPlace(place);
                    setTab('detalle');
                    leafletMapRef.current?.flyTo([place.lat, place.lng], 16);
                  }}
                  className={`w-full rounded-[22px] border p-5 text-left transition ${
                    selectedPlace?.id === place.id
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-black">{place.name}</h3>

                      <p
                        className={`text-sm ${
                          selectedPlace?.id === place.id
                            ? 'text-neutral-300'
                            : 'text-neutral-500'
                        }`}
                      >
                        {place.category}
                      </p>
                    </div>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full text-xl ${
                        selectedPlace?.id === place.id
                          ? 'bg-white text-black'
                          : 'bg-neutral-100'
                      }`}
                    >
                      {getCategoryIcon(place.category)}
                    </div>
                  </div>

                  <p className="mt-3 text-sm">
                    <Stars rating={place.rating} /> {place.rating.toFixed(1)}
                  </p>

                  <p className="mt-2 text-sm">⌖ {place.address}</p>
                </button>
              ))}
            </div>
          )}

          {tab === 'detalle' && selectedPlace && (
            <div className="mt-8 rounded-[28px] border border-neutral-200 bg-white p-5">
              <button
                onClick={() => setTab('explorar')}
                className="text-sm font-bold"
              >
                ← Volver
              </button>

              <div className="mt-5 flex h-[92px] items-center justify-center rounded-[22px] bg-neutral-100 text-5xl">
                {getCategoryIcon(selectedPlace.category)}
              </div>

              <div className="mt-5 flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-black">{selectedPlace.name}</h2>

                  <p className="text-sm text-neutral-500">
                    {selectedPlace.category}
                  </p>
                </div>

                <button
                  onClick={() => toggleSave(selectedPlace.id)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-bold"
                >
                  {saved.includes(selectedPlace.id) ? 'Guardado ✓' : 'Guardar'}
                </button>
              </div>

              <p className="mt-3 text-sm">
                <Stars rating={selectedPlace.rating} />{' '}
                {Number(selectedPlace.rating).toFixed(1)} (
                {selectedPlace.reviews} reseñas)
              </p>

              <div className="mt-4 rounded-[18px] bg-neutral-50 p-4 text-sm">
                <p>⌖ {selectedPlace.address}</p>
                <p className="mt-2">◷ {selectedPlace.schedule}</p>
                <p className="mt-2">{selectedPlace.price}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {selectedPlace.services?.map((service) => (
                  <span
                    key={service}
                    className="rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium"
                  >
                    {service}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-neutral-700">
                {selectedPlace.description}
              </p>

              <button
                onClick={() => openGoogleMaps(selectedPlace)}
                className="mt-6 w-full rounded-[16px] bg-black py-4 text-sm font-bold text-white"
              >
                Cómo llegar
              </button>

              <div className="mt-7 border-t border-neutral-200 pt-5">
                <h3 className="font-black">Comentarios</h3>

                <div className="mt-4 space-y-3">
                  {(selectedPlace.comments || []).length === 0 && (
                    <p className="text-sm text-neutral-500">
                      Aún no hay comentarios para este proveedor.
                    </p>
                  )}

                  {(selectedPlace.comments || []).map((comment) => (
                    <div
                      key={comment.id}
                      className="rounded-[18px] bg-neutral-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-bold">
                          {comment.email}
                        </p>

                        <Stars rating={comment.rating} />
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={addComment} className="mt-5 space-y-3">
                  {userEmail ? (
                    <p className="text-xs text-neutral-500">
                      Comentando como <strong>{userEmail}</strong>
                    </p>
                  ) : (
                    <p className="rounded-[14px] bg-neutral-100 p-3 text-sm text-neutral-600">
                      Entra con tu correo para escribir un comentario.
                    </p>
                  )}

                  <select
                    className="w-full rounded-[14px] border p-3 text-sm"
                    value={commentRating}
                    onChange={(e) => setCommentRating(e.target.value)}
                    disabled={!userEmail}
                  >
                    <option value="5">★★★★★ Excelente</option>
                    <option value="4">★★★★☆ Bueno</option>
                    <option value="3">★★★☆☆ Regular</option>
                    <option value="2">★★☆☆☆ Malo</option>
                    <option value="1">★☆☆☆☆ Muy malo</option>
                  </select>

                  <textarea
                    className="min-h-[100px] w-full rounded-[14px] border p-3 text-sm"
                    placeholder="Escribe tu experiencia con este proveedor..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    disabled={!userEmail}
                  />

                  <button
                    disabled={!userEmail}
                    className="w-full rounded-[14px] bg-black py-3 text-sm font-bold text-white disabled:opacity-30"
                  >
                    Publicar comentario
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'agregar' && (
            <form
              onSubmit={submitProvider}
              className="mt-8 rounded-[24px] border border-neutral-200 p-5"
            >
              <h2 className="text-2xl font-black">Agregar proveedor</h2>

              <p className="mt-2 text-sm text-neutral-500">
                El lugar queda pendiente hasta aprobación.
              </p>

              <div className="mt-5 space-y-3">
                <input
                  className="w-full rounded-[16px] border p-4"
                  placeholder="Nombre del lugar"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <input
                  className="w-full rounded-[16px] border p-4"
                  placeholder="Dirección"
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />

                <select
                  className="w-full rounded-[16px] border p-4"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {categories
                    .filter((c) => c !== 'Todos')
                    .map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                </select>

                <select
                  className="w-full rounded-[16px] border p-4"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                >
                  <option value="$ Precio bajo">$ Precio bajo</option>
                  <option value="$$ Precio moderado">$$ Precio moderado</option>
                  <option value="$$$ Precio alto">$$$ Precio alto</option>
                </select>

                <input
                  className="w-full rounded-[16px] border p-4"
                  placeholder="Horario opcional"
                  value={form.schedule}
                  onChange={(e) =>
                    setForm({ ...form, schedule: e.target.value })
                  }
                />

                <input
                  className="w-full rounded-[16px] border p-4"
                  placeholder="Servicios o productos"
                  value={form.services}
                  onChange={(e) =>
                    setForm({ ...form, services: e.target.value })
                  }
                />

                <textarea
                  className="min-h-[130px] w-full rounded-[16px] border p-4"
                  placeholder="Descripción"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />

                <button className="w-full rounded-[16px] bg-black py-4 font-bold text-white">
                  Enviar para aprobación
                </button>
              </div>
            </form>
          )}

          {tab === 'pendientes' && (
            <div className="mt-8 space-y-3">
              {pending.length === 0 && (
                <p className="text-sm text-neutral-500">
                  No hay lugares pendientes.
                </p>
              )}

              {pending.map((item) => (
                <div key={item.id} className="rounded-[22px] border p-5">
                  <h3 className="text-lg font-black">{item.name}</h3>

                  <p className="text-sm text-neutral-500">{item.address}</p>

                  <p className="mt-3 text-sm">{item.description}</p>

                  {isAdmin && (
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        onClick={() => approveProvider(item)}
                        className="rounded-[14px] bg-black py-3 font-bold text-white"
                      >
                        Aprobar
                      </button>

                      <button
                        onClick={() => rejectProvider(item)}
                        className="rounded-[14px] border border-black py-3 font-bold"
                      >
                        Rechazar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'nosotros' && (
            <div className="mt-8 rounded-[28px] border border-neutral-200 bg-white p-6">
              <h2 className="text-3xl font-black">Esto no es solo una A*</h2>

              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                MAPA* es una plataforma colaborativa creada para estudiantes de
                Ingeniería de Diseño de Producto.
              </p>

              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                Busca centralizar proveedores, materiales, servicios y recursos
                útiles para el desarrollo de proyectos, prototipos y entregas
                académicas.
              </p>

              <p className="mt-4 text-sm text-neutral-500">
                Los lugares agregados deben ser aprobados por la representación
                antes de hacerse públicos.
              </p>
            </div>
          )}
        </aside>

        <section className="relative min-h-[760px]">
          <div ref={mapRef} className="h-full min-h-[760px] w-full" />
        </section>
      </section>
    </main>
  );
}
