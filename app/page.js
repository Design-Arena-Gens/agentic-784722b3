'use client';

import { useState, useRef } from 'react';

export default function Home() {
  const [image, setImage] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [effect, setEffect] = useState('zoom');
  const [duration, setDuration] = useState(5);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target.result);
        setVideoUrl(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const createVideo = async () => {
    if (!image) return;

    setIsProcessing(true);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    img.onload = async () => {
      canvas.width = 1280;
      canvas.height = 720;

      const fps = 30;
      const totalFrames = duration * fps;
      const frames = [];

      for (let frame = 0; frame < totalFrames; frame++) {
        const progress = frame / totalFrames;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const imgAspect = img.width / img.height;
        const canvasAspect = canvas.width / canvas.height;

        let drawWidth, drawHeight, x, y;

        if (effect === 'zoom') {
          const scale = 1 + progress * 0.3;
          drawWidth = canvas.width * scale;
          drawHeight = canvas.height * scale;
          x = (canvas.width - drawWidth) / 2;
          y = (canvas.height - drawHeight) / 2;
        } else if (effect === 'pan') {
          if (imgAspect > canvasAspect) {
            drawHeight = canvas.height;
            drawWidth = drawHeight * imgAspect;
          } else {
            drawWidth = canvas.width;
            drawHeight = drawWidth / imgAspect;
          }
          x = -progress * (drawWidth - canvas.width);
          y = (canvas.height - drawHeight) / 2;
        } else if (effect === 'fade') {
          ctx.globalAlpha = 0.3 + 0.7 * Math.sin(progress * Math.PI);
          if (imgAspect > canvasAspect) {
            drawHeight = canvas.height;
            drawWidth = drawHeight * imgAspect;
          } else {
            drawWidth = canvas.width;
            drawHeight = drawWidth / imgAspect;
          }
          x = (canvas.width - drawWidth) / 2;
          y = (canvas.height - drawHeight) / 2;
        } else if (effect === 'rotate') {
          const angle = progress * Math.PI / 4;
          ctx.save();
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate(angle);
          drawWidth = canvas.width;
          drawHeight = canvas.height;
          x = -drawWidth / 2;
          y = -drawHeight / 2;
          ctx.drawImage(img, x, y, drawWidth, drawHeight);
          ctx.restore();
          frames.push(canvas.toDataURL('image/jpeg', 0.8));
          continue;
        }

        ctx.drawImage(img, x, y, drawWidth, drawHeight);
        ctx.globalAlpha = 1;

        frames.push(canvas.toDataURL('image/jpeg', 0.8));
      }

      const stream = canvas.captureStream(fps);
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 5000000
      });

      const chunks = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setIsProcessing(false);
      };

      mediaRecorder.start();

      for (let i = 0; i < frames.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000 / fps));
      }

      mediaRecorder.stop();
    };

    img.src = image;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      <h1 style={{
        color: 'white',
        fontSize: '48px',
        marginBottom: '10px',
        textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
      }}>
        🎬 تبدیل عکس به ویدیو
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '18px', marginBottom: '40px' }}>
        عکس خود را آپلود کنید و به یک ویدیو زیبا تبدیل کنید
      </p>

      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        maxWidth: '900px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{ marginBottom: '30px' }}>
          <label style={{
            display: 'block',
            marginBottom: '15px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#333'
          }}>
            📸 انتخاب عکس:
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{
              width: '100%',
              padding: '15px',
              border: '2px dashed #667eea',
              borderRadius: '10px',
              fontSize: '16px',
              cursor: 'pointer',
              background: '#f8f9ff'
            }}
          />
        </div>

        {image && (
          <>
            <div style={{ marginBottom: '30px' }}>
              <label style={{
                display: 'block',
                marginBottom: '15px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                ✨ انتخاب افکت:
              </label>
              <select
                value={effect}
                onChange={(e) => setEffect(e.target.value)}
                style={{
                  width: '100%',
                  padding: '15px',
                  border: '2px solid #667eea',
                  borderRadius: '10px',
                  fontSize: '16px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="zoom">زوم (Zoom)</option>
                <option value="pan">حرکت افقی (Pan)</option>
                <option value="fade">محو شدن (Fade)</option>
                <option value="rotate">چرخش (Rotate)</option>
              </select>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <label style={{
                display: 'block',
                marginBottom: '15px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                ⏱️ مدت زمان: {duration} ثانیه
              </label>
              <input
                type="range"
                min="3"
                max="10"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                style={{
                  width: '100%',
                  height: '8px',
                  borderRadius: '5px',
                  background: '#ddd',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              />
            </div>

            <div style={{ marginBottom: '30px', textAlign: 'center' }}>
              <img
                src={image}
                alt="Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '400px',
                  borderRadius: '10px',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
                }}
              />
            </div>

            <button
              onClick={createVideo}
              disabled={isProcessing}
              style={{
                width: '100%',
                padding: '20px',
                fontSize: '20px',
                fontWeight: 'bold',
                color: 'white',
                background: isProcessing
                  ? 'linear-gradient(135deg, #999 0%, #666 100%)'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '10px',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => !isProcessing && (e.target.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              {isProcessing ? '🔄 در حال ساخت ویدیو...' : '🎥 ساخت ویدیو'}
            </button>
          </>
        )}

        {videoUrl && (
          <div style={{ marginTop: '40px' }}>
            <h2 style={{
              fontSize: '24px',
              marginBottom: '20px',
              color: '#333',
              textAlign: 'center'
            }}>
              ✅ ویدیو شما آماده است!
            </h2>
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              autoPlay
              loop
              style={{
                width: '100%',
                borderRadius: '10px',
                boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
                marginBottom: '20px'
              }}
            />
            <a
              href={videoUrl}
              download="my-video.webm"
              style={{
                display: 'block',
                padding: '15px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: 'white',
                background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                border: 'none',
                borderRadius: '10px',
                textAlign: 'center',
                textDecoration: 'none',
                boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
              }}
            >
              💾 دانلود ویدیو
            </a>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
