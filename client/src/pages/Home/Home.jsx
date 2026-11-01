import { Link } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import usePhotos from '@/features/gallery/usePhotos';
import { Alert, Button, EmptyState, Icon, Spinner } from '@/components/common';
import './Home.css';

const FEATURES = [
  { icon: 'spark', title: 'Semantic search', text: 'Find any image by describing it in plain language.' },
  { icon: 'grid', title: 'Auto-tagging', text: 'Every upload is analysed and labelled automatically.' },
  { icon: 'upload', title: 'Bulk upload', text: 'Drag and drop multiple images at once to add them to your gallery.' },
];

const STEPS = [
  { title: 'Create an account', text: 'Register in seconds with your name and email.' },
  { title: 'Upload your photos', text: 'Add images from your device using drag and drop.' },
  { title: 'Search with AI', text: 'Type what you remember and let AI find the photo.' },
];

/** Signed-in users see their own latest photos (real backend data). */
function RecentPhotos() {
  const { photos, loading, error, refresh } = usePhotos();
  const recent = photos.slice(0, 6);

  return (
    <div className="hero-panel">
      <div className="hero-panel__head">
        <h2>Your recent photos</h2>
        {photos.length > 0 && (
          <Link to="/gallery" className="panel__link">
            View all
          </Link>
        )}
      </div>
      {loading ? (
        <div className="center-block">
          <Spinner label="Loading" />
        </div>
      ) : error ? (
        <Alert
          type="error"
          action={
            <Button size="sm" variant="outline" onClick={refresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : recent.length ? (
        <div className="hero-panel__grid">
          {recent.map((p) => (
            <Link to="/gallery" key={p.id} className="hero-panel__thumb">
              <img src={p.url} alt={p.title} loading="lazy" />
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          compact
          icon="image"
          title="No photos uploaded yet"
          text="Photos you upload will appear here."
          action={
            <Button as={Link} to="/gallery" size="sm">
              <Icon name="upload" size={14} /> Upload photos
            </Button>
          }
        />
      )}
    </div>
  );
}

/** Guests see a short explanation of how the app works. */
function HowItWorks() {
  return (
    <div className="hero-panel">
      <div className="hero-panel__head">
        <h2>How it works</h2>
      </div>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="steps__item">
            <span className="steps__num">{i + 1}</span>
            <div>
              <strong>{s.title}</strong>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <section className="hero container">
        <div className="hero__copy">
          <span className="eyebrow">AI-powered photo gallery</span>
          <h1 className="hero__title">
            Your photos.
            <br />
            <em>Indexed.</em>
            <br />
            Searchable.
          </h1>
          <p className="hero__lead">
            A smart gallery that understands what is inside every image — so you never have to scroll
            endlessly to find a picture again.
          </p>
          <div className="hero__ctas">
            {isAuthenticated ? (
              <>
                <Button as={Link} to="/gallery" size="lg">
                  Open gallery <Icon name="arrow" size={16} />
                </Button>
                <Button as={Link} to="/dashboard" size="lg" variant="outline">
                  Go to dashboard
                </Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/auth?mode=register" size="lg">
                  Get started <Icon name="arrow" size={16} />
                </Button>
                <Button as={Link} to="/auth" size="lg" variant="outline">
                  Sign in
                </Button>
              </>
            )}
          </div>
        </div>
        {isAuthenticated ? <RecentPhotos /> : <HowItWorks />}
      </section>

      <hr className="divider" />

      <section className="features container" aria-label="Features">
        {FEATURES.map((f, i) => (
          <div className="feature" key={f.title}>
            <span className="feature__num">0{i + 1}</span>
            <span className="feature__icon">
              <Icon name={f.icon} size={26} />
            </span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
