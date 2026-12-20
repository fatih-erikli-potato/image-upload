import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import "./App.css";
const MAX_W = 512;
const DPI = 2;
type XY = {
  x: number;
  y: number;
};
function add(xy1: XY, xy2: XY) {
  return {
    x: xy1.x + xy2.x,
    y: xy1.y + xy2.y,
  };
}
function sub(xy1: XY, xy2: XY) {
  return {
    x: xy1.x - xy2.x,
    y: xy1.y - xy2.y,
  };
}
function mul(xy1: XY, m: number) {
  return {
    x: xy1.x * m,
    y: xy1.y * m,
  };
}
function div(xy1: XY, m: number) {
  return {
    x: xy1.x / m,
    y: xy1.y / m,
  };
}
function overwriteCanvasPromise(imageUrl: string) {
  return new Promise((resolve) => {
    const image = new Image();
    image.addEventListener("load", () => {
      const canvas = document.createElement("canvas");
      canvas.setAttribute("width", `${image.width}px`);
      canvas.setAttribute("height", `${image.height}px`);
      const context = canvas.getContext("2d")!;
      resolve({context, image})
      
    });
    image.src = imageUrl!;
  }).then(() => {
    console.log("1")
  })
}
function createCanvasElement(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("width", `${width}px`);
  canvas.setAttribute("height", `${height}px`);
  return canvas
}
function App() {
  const [imageUrl, setImageUrl] = useState<string>();
  const [canvasDim, setCanvasDim] = useState({
    width: 512,
    height: 512,
  });
  const [zoom, setZoom] = useState(1);
  const [rotate, setRotate] = useState(0);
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
      let p1 = { x: 0, y: 0 };
      let p2 = {
        x: p1.x + canvasDim.width * DPI,
        y: p1.y + canvasDim.height * DPI,
      };
      const c = {
        x: canvasRef.current!.width / 2,
        y: canvasRef.current!.height / 2,
      };
      p1 = sub(p1, c);
      p2 = sub(p2, c);
      p1 = mul(p1, zoom);
      p2 = mul(p2, zoom);
      p1 = add(p1, c);
      p2 = add(p2, c);
      context.clearRect(0, 0, canvasDim.width * DPI, canvasDim.height * DPI);
      context.save();
      context.translate(move.x, move.y);
      context.translate(c.x, c.y);
      const rad = (rotate * Math.PI) / 180;
      context.rotate(rad);
      context.translate(-c.x, -c.y);
      context.drawImage(image, p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
      context.restore();
      setCanvasDim(canvasDim);
    });
    image.src = imageUrl;
  }, [imageUrl, zoom, move, rotate]);
  function flipHorizontally() {
    const image = new Image();
    image.addEventListener("load", () => {
      const canvas = createCanvasElement(image.width, image.height);
      const context = canvas.getContext("2d")!;
      context.save();
      context.scale(-1, 1);
      context.drawImage(image, 0, 0, image.width * -1, image.height);
      context.restore();
      const dataUrl = canvas.toDataURL();
      setImageUrl(dataUrl)
    });
    image.src = imageUrl!;
  }
  function flipVertically() {
    const image = new Image();
    image.addEventListener("load", () => {
      const canvas = createCanvasElement(image.width, image.height);
      const context = canvas.getContext("2d")!;
      context.save();
      context.scale(1, -1);
      context.drawImage(image, 0, 0, image.width, image.height * -1);
      context.restore();
      const dataUrl = canvas.toDataURL();
      setImageUrl(dataUrl)
    });
    image.src = imageUrl!;
  }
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
      <div>
        Rotate
        <input
          type={"range"}
          value={rotate}
          min="-45"
          max="45"
          onChange={(event) => {
            setRotate(event.target.valueAsNumber);
          }}
        />
      </div>
      <div>
        <button
          onClick={(event) => {
            event.preventDefault();
            flipHorizontally();
          }}
        >
          Flip horizontally
        </button>{" "}
        <button
          onClick={(event) => {
            event.preventDefault();
            flipVertically();
          }}
        >
          Flip vertically
        </button>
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
