import { Link } from 'react-router-dom';

export default function Inicio() {
    return (
        <>
            {/* Bootstrap: en pantallas grandes texto e imagen van lado a lado; en celular, uno bajo el otro. */}
            <section className="row align-items-center g-4">
                <div className="col-12 col-md-7">
                    <h2>Celebrando 50 años de dulzura</h2>
                    <p>
                        Pastelería 1000 Sabores es un referente en la repostería chilena.
                        Famosos por nuestro récord Guinness en 1995, hoy renovamos nuestra
                        experiencia online para seguir entregando tortas y productos de alta calidad.
                    </p>
                    <p><Link to="/catalogo">Ver el catálogo de productos</Link></p>
                </div>
                <div className="col-12 col-md-5 text-center">
                    <img src="/img/torta.svg" alt="Torta de tres pisos de la Pastelería 1000 Sabores"
                        className="img-fluid imagen-inicio" />
                </div>
            </section>

            <section>
                <h3>Nuestra misión</h3>
                <p>
                    Ofrecer una experiencia dulce y memorable, proporcionando productos
                    de repostería de alta calidad para todas las ocasiones.
                </p>
            </section>

            <section>
                <h3>Video institucional</h3>
                {/* ratio-16x9 de Bootstrap: el video se adapta al ancho de la pantalla manteniendo la proporción. */}
                <div className="ratio ratio-16x9 video-inicio">
                    <iframe
                        src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                        title="Video Pastelería 1000 Sabores"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen>
                    </iframe>
                </div>
            </section>
        </>
    );
}
