import React from 'react';
import { ShoppingBag, MessageCircle } from 'lucide-react';

export default function CatalogoView({ data }) {
  const cleanPhone = (data.whatsapp || '').replace(/\D/g, '');

  const buildWhatsappHref = (prod) => {
    const msg = encodeURIComponent(
      'Hola, deseo consultar por "' + prod.nombre + '" (' + prod.precio + ') de ' + data.nombre + '.'
    );
    if (cleanPhone) {
      return 'https://api.whatsapp.com/send?phone=' + cleanPhone + '&text=' + msg;
    }
    return 'https://api.whatsapp.com/send?text=' + msg;
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Tienda Institucional</p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Catálogo Oficial
      </h2>

      <div className="grid md:grid-cols-3 gap-6">
        {(data.catalogo || []).map((prod) => (
          <div key={prod.id} className="glass-morado rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center text-yellow-300 mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <span className="text-[10px] uppercase tracking-widest text-teal-300 font-bold">
                {prod.categoria}
              </span>
              <h3 className="font-festiva text-lg font-bold text-yellow-200 mt-1">{prod.nombre}</h3>
              <p className="text-sm text-purple-200/80 mt-2">{prod.descripcion}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-yellow-500/20 flex items-center justify-between">
              <span className="font-festiva text-xl font-bold text-yellow-300">{prod.precio}</span>
              <a
                href={buildWhatsappHref(prod)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dorado px-4 py-2 rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 no-underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Pedir
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
