import { Composition } from "remotion";
import { Anuncio, type AnuncioProps, DURATION, FPS } from "./Anuncio";

const defaultProps: AnuncioProps = {
  // Dominio aún no decidido: vacío = no se muestra en el cierre.
  url: "",
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Anuncio"
      component={Anuncio}
      durationInFrames={DURATION}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  );
};
