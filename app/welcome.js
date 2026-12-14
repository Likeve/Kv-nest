const nearbyImages = [
  'IMG_4634.JPG','IMG_4677.JPG','IMG_4678.JPG','IMG_4679.JPG',
  'IMG_4680.JPG','IMG_4681.JPG','IMG_4682.JPG','IMG_4684.JPG',
];

export const welcomeMarkup = `<section class="welcome-section" id="welcome" aria-labelledby="welcome-title">
  <div class="wrap welcome-grid">
    <div class="welcome-media">
      <img class="welcome-photo" src="/images/welcome/welcome-langli.jpg" alt="Langli lifestyle district in Chengdu at night" width="472" height="662" loading="lazy">
      <button type="button" class="nearby-btn" id="viewNearby">View more nearby places</button>
    </div>
    <div class="welcome-copy">
      <div class="welcome-eyebrow reveal-fade">01 / Welcome</div>
      <h2 id="welcome-title" class="reveal-heading">Modern convenience.<br><span>Authentic Chengdu living.</span></h2>
      <div class="welcome-description">
        <p>Located in one of Chengdu’s emerging premium business and lifestyle districts, the apartment brings modern urban convenience and authentic local culture together.</p>
        <p>Just downstairs, <strong>Langli (廊里)</strong> is a boutique lifestyle and arts district featuring specialty cafés, independent restaurants, designer stores and creative spaces. A <strong>Freshippo (Hema Fresh) supermarket</strong> on Level B1 makes everyday grocery shopping effortless.</p>
        <p>An underground passage on Level B1 connects directly to the <strong>metro station</strong>, with <strong>Chengdu East Railway Station just one stop away</strong>, making city exploration and high-speed rail travel incredibly convenient.</p>
        <p>The surrounding neighborhood offers premium shopping malls, luxury spas, fitness centers, sports facilities and top-tier hospitals, alongside vibrant local food streets and night markets.</p>
        <p>From your morning coffee and daily workout to weekend adventures across China, everything starts right at your doorstep.</p>
      </div>
    </div>
  </div>
  <dialog id="nearbyModal" class="nearby-modal" aria-label="Nearby places gallery">
    <div class="nearby-modal-inner">
      <div class="nearby-modal-head">
        <h3>Nearby places</h3>
        <button type="button" class="close" data-close="nearbyModal" aria-label="Close">&times;</button>
      </div>
      <div class="nearby-gallery">
        ${nearbyImages.map(f=>`<img src="/images/welcome/${f}" alt="Nearby place" loading="lazy">`).join('')}
      </div>
    </div>
  </dialog>
</section>`;
