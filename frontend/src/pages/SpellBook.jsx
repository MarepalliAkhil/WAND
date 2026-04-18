import React, { useState, useEffect, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { fetchSpells, executeSpell } from '../services/api';
import SpellCard from '../components/SpellCard';
import ScrollSpellModal from '../components/ScrollSpellModal';
import { interpretAndExecute } from '../utils/EffectEngine';
import "../styles/SpellBook.css";

const Page = React.forwardRef((props, ref) => {
  const { title, children, className, ...otherProps } = props;
  return (
    <div {...otherProps} ref={ref} className={`book-page ${className || ''}`} data-density="soft">
      <div className="page-border">
          {title && <h2 className="page-title">{title}</h2>}
          <div className="spells-container">
              {children}
          </div>
      </div>
    </div>
  );
});

const CoverPage = React.forwardRef((props, ref) => {
  const { isInside, isBack, title, subtitle, className, ...otherProps } = props;
  return (
    <div {...otherProps} ref={ref} className={`book-cover ${isInside ? 'book-cover-inside' : ''} ${className || ''}`} data-density="hard">
       {!isInside && (
           <img src={isBack ? "/back_cover.png" : "/cover.png"} alt="Cover" className="cover-img" onError={(e) => e.target.style.display = 'none'} />
       )}
       {isInside && (
           <div className="cover-inside-texture"></div>
       )}
       {!isBack && !isInside && (
         <div className="cover-border">
            <h1 className="cover-title">{title}</h1>
            <div className="cover-subtitle">{subtitle}</div>
         </div>
       )}
    </div>
  );
});

function SpellBook() {
  const [spells, setSpells] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedSpell, setSelectedSpell] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const bookRef = useRef(null);

  const categories = ["Utility", "Light & Display", "Web & Application", "System Control", "Special Effects", "Harry Potter Special Effects"];

  useEffect(() => {
    loadSpells();
    
    // Global listener for spell execution from within the scroll
    const handleWandExecute = (e) => {
        handleExecute(e.detail);
    };
    window.addEventListener('wand-execute-spell', handleWandExecute);

    const handleKeyDown = (e) => {
      if (isModalOpen) return;
      if (e.key === 'ArrowRight') bookRef.current?.pageFlip()?.flipNext();
      if (e.key === 'ArrowLeft') bookRef.current?.pageFlip()?.flipPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('wand-execute-spell', handleWandExecute);
    };
  }, [isModalOpen]);

  const loadSpells = async () => {
    try {
      const data = await fetchSpells();
      const uniqueSpells = Array.from(new Map(data.map(s => [s.name.toLowerCase(), s])).values())
        .sort((a, b) => a.name.localeCompare(b.name));
      setSpells(uniqueSpells);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const onFlip = (e) => {
      setCurrentPage(e.data);
      try {
          const audio = new Audio('https://actions.google.com/sounds/v1/foley/book_page_turn.ogg');
          audio.volume = 0.3;
          audio.play().catch(() => {});
      } catch (err) {}
  };
  
  const handleExecute = async (name) => {
      try {
          const res = await executeSpell(name);
          interpretAndExecute(res.description || name, res.parameter || res.result || res.status);
      } catch (err) {
          console.error(err);
      }
  };

  const openSpellDetails = (spell, e) => {
    if (e) e.stopPropagation();
    setSelectedSpell(spell);
    setIsModalOpen(true);
  };

  const closeSpellDetails = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedSpell(null), 800);
  };

  if (isLoading) return <div className="loading">Awakening the Eternal Tome...</div>;

  // Build the book pages array
  const pages = [];
  pages.push(<CoverPage key="front-cover" title="" subtitle="" />);
  pages.push(<CoverPage key="front-inside" isInside={true} />);
  
  categories.forEach((cat) => {
    const chapterSpells = spells.filter(s => s.category.trim() === cat.trim());
    pages.push(
      <Page key={cat} title={cat === "Web & Application" ? "Web & Apps" : cat}>
        {chapterSpells.map(spell => (
          <SpellCard 
            key={spell.id} 
            spell={spell} 
            onExecute={handleExecute}
            onClick={(e) => openSpellDetails(spell, e)}
          />
        ))}
        {chapterSpells.length === 0 && 
          <p style={{ color: '#d4af37', opacity: 0.5, marginTop: '20px', textAlign: 'center' }}>- Empty Chapter -</p>
        }
      </Page>
    );
  });
  
  pages.push(
    <Page key="epilogue" title="Epilogue" className="end-page">
       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#f1e5ac', textAlign: 'center', position: 'relative', zIndex: 1 }}>
           <div className="magical-seal-reverted" style={{ marginBottom: '20px', opacity: 0.3 }}></div>
           <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Knowledge is the Final Magic</h3>
           <p style={{ opacity: 0.4, fontSize: '0.7rem', marginTop: '40px' }}>Eternal Tome V1.0</p>
       </div>
    </Page>
  );

  if (pages.length % 2 !== 0) {
    pages.push(<Page key="blank-balance" />);
  }

  pages.push(<CoverPage key="back-inside" isInside={true} />);
  pages.push(<CoverPage key="back-cover" isBack={true} />);

  return (
    <div className="spellbook-wrapper-container">
      <div className={`spellbook-layout ${isModalOpen ? 'modal-active' : ''}`}>
        {/* LEFT: BOOK SECTION */}
        <div className="book-section">
          <HTMLFlipBook 
            width={400} 
            height={610} 
            size="fixed"
            minWidth={400}
            maxWidth={400}
            minHeight={610}
            maxHeight={610}
            drawShadow={true}
            maxShadowOpacity={0.8}
            showCover={true}
            mobileScrollSupport={true}
            onFlip={onFlip}
            className="the-book"
            ref={bookRef}
            usePortrait={window.innerWidth <= 1024}
            disableFlipByClick={true} // Strict fix: No flip on click
            useMouseEvents={!isModalOpen}
            flippingTime={1000}
            swipeDistance={40}
            showPageCorners={true}
            clickEventForward={false}
            startPage={currentPage}
            style={{ margin: '0' }}
          >
            {pages}
          </HTMLFlipBook>

          {/* Manual Navigation Arrows */}
          <div className="magical-navigation">
            <button className="nav-btn" onClick={() => bookRef.current?.pageFlip()?.flipPrev()}>⟨</button>
            <button className="nav-btn" onClick={() => bookRef.current?.pageFlip()?.flipNext()}>⟩</button>
          </div>
        </div>

        {/* RIGHT: TITLE + CAPTION */}
        <div className="info-section">
          <h1 className="wand-title">W.A.N.D.</h1>
          <div className="wand-divider"></div>
          <p className="wand-caption">
            Ancient Spell Archive of BrightLord
          </p>
          <div className="magical-description">
            Unfold the mysteries of the system through the sacred grimoire of the elders.
          </div>
        </div>
      </div>

      <ScrollSpellModal 
        spell={selectedSpell} 
        isOpen={isModalOpen} 
        onClose={closeSpellDetails} 
      />
    </div>
  );
}


export default SpellBook;
