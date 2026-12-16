import { Composition, Still } from "remotion";
import { Anuncio, type AnuncioProps, DURATION, FPS } from "./Anuncio";
import { Portada, PortadaFija, PORTADA_DURATION, PORTADA_FPS, type PortadaProps } from "./Portada";

const defaultProps: AnuncioProps = {
  // Dominio aún no decidido: vacío = no se muestra en el cierre.
  url: "",
};
const portadaProps: PortadaProps = { variante: "A" };

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Anuncio"
        component={Anuncio}
        durationInFrames={DURATION}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />
      {/* Gancho animado de 3,2 s que va antes del anuncio */}
      <Composition
        id="Portada"
        component={Portada}
        durationInFrames={PORTADA_DURATION}
        fps={PORTADA_FPS}
        width={1080}
        height={1920}
        defaultProps={portadaProps}
      />
      {/* Imagen fija de portada / miniatura */}
      <Still id="PortadaFija" component={PortadaFija} width={1080} height={1920} defaultProps={portadaProps} />
    </>
  );
};
