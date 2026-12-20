import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import "./App.css";
const MAX_W = 512;
const DPI = 2;
type XY = {
  x: number;
  y: number;
};
function App() {
  const [imageUrl, setImageUrl] = useState();
  const [canvasDim, setCanvasDim] = useState({
    width: 512,
    height: 512,
  });
  const [zoom, setZoom] = useState(1);
  const [move, setMove] = useState<XY>({ x: 0, y: 0 });
  const [moveWhenDragStart, setMoveWhenDragStart] = useState<XY>();
  const [cursorWhenDragStart, setCursorWhenDragStart] = useState<XY>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = function (e: any) {
        setImageUrl(e.target.result);
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  }
  useEffect(() => {
    if (!imageUrl) {
      return;
    }
    const image = new Image();
    image.addEventListener("load", () => {
      const canvasDim = {
        width: MAX_W,
        height: (image.height * MAX_W) / image.width,
      };
      const context = canvasRef.current!.getContext("2d")!;
      const cx = canvasRef.current!.width / 2;
      const cy = canvasRef.current!.height / 2;
      let x1 = 0;
      let y1 = 0;
      let x2 = x1 + canvasDim.width * DPI;
      let y2 = y1 + canvasDim.height * DPI;
      x1 -= cx;
      y1 -= cy;
      x2 -= cx;
      y2 -= cy;
      x1 *= zoom;
      y1 *= zoom;
      x2 *= zoom;
      y2 *= zoom;
      x1 += cx;
      y1 += cy;
      x2 += cx;
      y2 += cy;
      context.drawImage(
        image,
        x1 + move.x,
        y1 + move.y,
        x2 - x1,
        y2 - y1,
      );
      setCanvasDim(canvasDim);
    });
    image.src = imageUrl;
  }, [imageUrl, zoom, move]);
  return (
    <div className={"image-upload"}>
      <title>Linked-in style image upload window</title>
      <input type={"file"} onChange={handleChange} />
      <div>
        Zoom
        <input
          type={"range"}
          value={zoom}
          min="1"
          step={"0.5"}
          max="10"
          onChange={(event) => {
            setZoom(event.target.valueAsNumber);
          }}
        />
      </div>
      <canvas
        onMouseDown={(event) => {
          setMoveWhenDragStart(move);
          setCursorWhenDragStart({ x: event.clientX, y: event.clientY });
        }}
        onMouseMove={(event) => {
          if (moveWhenDragStart) {
            setMove({
              x:
                moveWhenDragStart.x +
                (event.clientX - cursorWhenDragStart!.x) * DPI,
              y:
                moveWhenDragStart.y +
                (event.clientY - cursorWhenDragStart!.y) * DPI,
            });
          }
        }}
        onMouseUp={() => {
          setMoveWhenDragStart(undefined);
          setCursorWhenDragStart(undefined);
        }}
        ref={canvasRef}
        style={{
          width: canvasDim.width,
          height: canvasDim.height,
        }}
        width={canvasDim.width * DPI}
        height={canvasDim.height * DPI}
      />
    </div>
  );
}

export default App;
