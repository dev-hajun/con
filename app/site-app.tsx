import { Fragment, type FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { buildPopularSearchHref } from "./search-routes";
import { getFreelancerResults, getServiceResults, type FreelancerSort, type ServiceSort } from "@/data/search";
import {
  activeOrder,
  categories,
  findCategory,
  findFreelancer,
  findService,
  formatWon,
  freelancers,
  messageRooms,
  popularSearchTerms,
  services,
  walletTransactions,
} from "@/data/marketplace";
import type { CategoryCode, Freelancer, MarketplaceService, PopularSearchTerm } from "@/types/domain";
import { PopularTerms } from "./popular-terms";

type Navigate = (path: string) => void;
type Notify = (message: string) => void;

const socialProviders = [
  { id: "kakao", label: "카카오" },
  { id: "naver", label: "네이버" },
  { id: "google", label: "Google" },
] as const;
type SocialProvider = (typeof socialProviders)[number]["id"];
const socialProviderIds = new Set<string>(socialProviders.map(({ id }) => id));

function subscribeToLoginProvider(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getLastLoginProvider(): SocialProvider | null {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem("con:last-login-provider");
  return saved && socialProviderIds.has(saved) ? saved as SocialProvider : null;
}

const noopSubmit = (event: FormEvent) => event.preventDefault();
const freelancerSortOptions = [
  { value: "RECOMMENDED", label: "CON 추천순" },
  { value: "RATING", label: "평점 높은순" },
  { value: "MOST_ORDERS", label: "거래 많은순" },
  { value: "LOWEST_PRICE", label: "낮은 가격순" },
] satisfies ReadonlyArray<{ value: FreelancerSort; label: string }>;
const serviceSortOptions = [
  { value: "RECOMMENDED", label: "CON 추천순" },
  { value: "RATING", label: "평점 높은순" },
  { value: "LOWEST_PRICE", label: "낮은 가격순" },
  { value: "NEWEST", label: "최신 등록순" },
] satisfies ReadonlyArray<{ value: ServiceSort; label: string }>;

function useSpaPath() {
  const [route, setRoute] = useState(() => ({ path: window.location.pathname, key: 0 }));
  useEffect(() => {
    const sync = () => setRoute((current) => ({ path: window.location.pathname, key: current.key + 1 }));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const navigate: Navigate = (nextPath) => {
    window.history.pushState({}, "", nextPath);
    setRoute((current) => ({ path: window.location.pathname, key: current.key + 1 }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return { path: route.path, routeKey: route.key, navigate };
}

function openMessageWindow(path = "/messages/room_001") {
  window.open(path, "_blank", "noopener,noreferrer");
}

function Brand({ navigate, inverse = false }: { navigate: Navigate; inverse?: boolean }) {
  return (
    <button className={`brand ${inverse ? "brand-inverse" : ""}`} onClick={() => navigate("/")} aria-label="CON 홈으로 이동">
      <img src="/assets/brand/con-logo.svg" alt="" width={375} height={159} />
    </button>
  );
}

function Header({ navigate }: { navigate: Navigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand navigate={navigate} />
        <nav className="main-nav" aria-label="주요 메뉴">
          <button onClick={() => navigate("/freelancers")}>프리랜서</button>
          <button onClick={() => navigate("/services")}>서비스</button>
          <button onClick={() => navigate("/projects/new")}>프로젝트 등록</button>
        </nav>
        <div className="header-actions">
          <button className="text-button hide-compact" onClick={() => openMessageWindow()}>메시지 <span className="notification-dot">2</span></button>
          <button className="profile-chip" onClick={() => navigate("/dashboard")} aria-label="내 대시보드">
            <span className="mini-avatar">YJ</span>
            <span>한유진</span>
          </button>
          <button className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen}>메뉴</button>
        </div>
      </div>
      {menuOpen && (
        <div className="compact-menu">
          <button onClick={() => navigate("/freelancers")}>프리랜서 찾기</button>
          <button onClick={() => navigate("/services")}>서비스 찾기</button>
          <button onClick={() => navigate("/projects/new")}>프로젝트 등록</button>
          <button onClick={() => navigate("/dashboard")}>마이 CON</button>
        </div>
      )}
    </header>
  );
}

function Footer({ navigate }: { navigate: Navigate }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Brand navigate={navigate} inverse />
        <p>좋은 작업이 시작되는<br />가장 단단한 연결.</p>
        <div className="footer-links">
          <div><strong>탐색</strong><button onClick={() => navigate("/freelancers")}>프리랜서</button><button onClick={() => navigate("/services")}>서비스</button></div>
          <div><strong>프로젝트</strong><button onClick={() => navigate("/projects/new")}>의뢰 등록</button><button onClick={() => navigate("/dashboard")}>진행 관리</button></div>
          <div><strong>계정</strong><button onClick={() => navigate("/auth/login")}>간편 로그인</button><button onClick={() => navigate("/my/profile")}>내 프로필</button></div>
        </div>
      </div>
      <div className="footer-bottom"><span>© 2026 CON</span><span>안전한 외주를 위한 에스크로 결제</span></div>
    </footer>
  );
}

function CategoryRail({ navigate }: { navigate: Navigate }) {
  return (
    <div className="category-grid">
      {categories.map((category) => (
        <button key={category.code} className="category-tile" onClick={() => navigate(`/freelancers?category=${category.code}`)}>
          <span className="tile-index">{category.index}</span>
          <span className="category-mark" style={{ background: category.markBackground, color: category.markForeground }}>{category.shortLabel}</span>
          <strong>{category.label}</strong>
          <small>{category.description}</small>
          <span className="tile-arrow">↗</span>
        </button>
      ))}
    </div>
  );
}

function ServiceCard({ service, navigate }: { service: MarketplaceService; navigate: Navigate }) {
  const seller = findFreelancer(service.sellerId);
  return (
    <article className="service-card" onClick={() => navigate(`/services/${service.id}`)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && navigate(`/services/${service.id}`)}>
      <div className="service-cover" style={{ background: service.coverTone }}>
        <span>{service.coverLabel}</span>
        <div className="cover-corner">CON<br />SELECT</div>
      </div>
      <div className="service-card-body">
        <div className="seller-line"><span className="tiny-avatar" style={{ background: seller.avatarTone }}>{seller.initials}</span><span>{seller.handle}</span><span className="verified-mark">✓</span></div>
        <h3>{service.title}</h3>
        <div className="card-meta"><span>★ {service.rating.toFixed(1)} <em>({service.reviewCount})</em></span><strong>{formatWon(service.startingPrice)}~</strong></div>
      </div>
    </article>
  );
}

function FreelancerCard({ freelancer, navigate }: { freelancer: Freelancer; navigate: Navigate }) {
  const category = findCategory(freelancer.categoryCode);
  return (
    <article className="freelancer-card" onClick={() => navigate(`/freelancers/${freelancer.id}`)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && navigate(`/freelancers/${freelancer.id}`)}>
      <div className="freelancer-top">
        <div className="avatar-large" style={{ background: freelancer.avatarTone }}>{freelancer.initials}</div>
        <button className="heart-button" aria-label="찜하기" onClick={(event) => event.stopPropagation()}>♡</button>
      </div>
      <span className="eyebrow">{category.label}</span>
      <h3>{freelancer.name} <span className="verified-mark">✓</span></h3>
      <p>{freelancer.headline}</p>
      <div className="skill-list">{freelancer.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
      <div className="freelancer-stats">
        <span>★ {freelancer.rating.toFixed(1)} <em>후기 {freelancer.reviewCount}</em></span>
        <strong>{formatWon(freelancer.startingPrice)}~</strong>
      </div>
    </article>
  );
}

function HomePage({ navigate }: { navigate: Navigate }) {
  const [query, setQuery] = useState("");
  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/freelancers${query ? `?query=${encodeURIComponent(query)}` : ""}`);
  };
  const selectPopularTerm = (term: PopularSearchTerm) => {
    navigate(buildPopularSearchHref(term));
  };
  return (
    <>
      <Header navigate={navigate} />
      <main>
        <section className="hero section-shell">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">OUTSOURCE, WITH CONFIDENCE</span>
            <h1>필요한 전문가를,<br /><span>더 정확하게.</span></h1>
            <p>이 프로젝트는 CREW CONSOLE KOREA와 ZEPICK KOREA가 함께합니다.</p>
            <form className="hero-search" onSubmit={submitSearch}>
              <div><input id="home-search" aria-label="어떤 전문가가 필요한가요?" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="어떤 전문가가 필요한가요?" /><button type="submit" aria-label="전문가 검색"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg></button></div>
            </form>
            <PopularTerms terms={popularSearchTerms} onSelect={selectPopularTerm} />
          </div>
        </section>

        <section className="trust-strip">
          <div><strong>12,840</strong><span>완료된 프로젝트</span></div><div><strong>4.91</strong><span>평균 만족도</span></div><div><strong>100%</strong><span>에스크로 보호</span></div><div><strong>6</strong><span>집중 전문 분야</span></div>
        </section>

        <section className="section-shell content-section">
          <div className="section-heading"><div><span className="eyebrow">ONLY WHAT MATTERS</span><h2>필요한 분야만,<br />더 깊게.</h2></div><p>CON은 여섯 가지 전문 분야에 집중합니다.<br />분야를 이해하는 전문가를 더 빠르게 만나보세요.</p></div>
          <CategoryRail navigate={navigate} />
        </section>

        <section className="content-section soft-section">
          <div className="section-shell">
            <div className="section-heading horizontal"><div><span className="eyebrow">CURATED TALENT</span><h2>지금 함께할 수 있는 전문가</h2></div><button className="arrow-link" onClick={() => navigate("/freelancers")}>전체 전문가 보기 <span>→</span></button></div>
            <div className="freelancer-grid featured-grid">{freelancers.slice(0, 4).map((freelancer) => <FreelancerCard key={freelancer.id} freelancer={freelancer} navigate={navigate} />)}</div>
          </div>
        </section>

        <section className="section-shell content-section">
          <div className="section-heading horizontal"><div><span className="eyebrow">READY TO START</span><h2>바로 시작할 수 있는 서비스</h2></div><button className="arrow-link" onClick={() => navigate("/services")}>모든 서비스 보기 <span>→</span></button></div>
          <div className="service-grid">{services.map((service) => <ServiceCard key={service.id} service={service} navigate={navigate} />)}</div>
        </section>

        <section className="safe-section">
          <div className="section-shell safe-layout">
            <div><span className="eyebrow light">CON SAFE PAYMENT</span><h2>결과를 확인할 때까지<br />결제금은 안전하게.</h2><p>결제금은 CON이 에스크로로 보관하고,<br />의뢰인이 결과물을 승인한 뒤 전문가에게 정산됩니다.</p><button className="button-light" onClick={() => navigate("/orders/order_001")}>거래 과정 살펴보기 →</button></div>
            <div className="steps-list">
              {["전문가와 상담", "견적 확인 및 결제", "에스크로 안전 보관", "납품 확인 후 정산"].map((step, index) => <div key={step}><span>0{index + 1}</span><strong>{step}</strong><i className={index === 2 ? "active" : ""}></i></div>)}
            </div>
          </div>
        </section>

        <section className="section-shell final-cta"><span className="eyebrow">START YOUR PROJECT</span><h2>만들고 싶은 것이 있다면,<br />이제 연결할 차례입니다.</h2><div><button className="button-dark large" onClick={() => navigate("/projects/new")}>프로젝트 등록하기</button><button className="button-outline large" onClick={() => navigate("/freelancers")}>전문가 둘러보기</button></div></section>
      </main>
      <Footer navigate={navigate} />
    </>
  );
}

function SearchHeader({ title, description }: { title: string; description: string }) {
  return <div className="search-title section-shell"><span className="eyebrow">DISCOVER CON</span><h1>{title}</h1><p>{description}</p></div>;
}

function FreelancerSearchPage({ navigate }: { navigate: Navigate }) {
  const params = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
  const initialCode = params.get("category") as CategoryCode | null;
  const [query, setQuery] = useState(params.get("keyword") ?? params.get("query") ?? "");
  const [category, setCategory] = useState<CategoryCode | "ALL">(categories.some((item) => item.code === initialCode) ? initialCode! : "ALL");
  const [availableOnly, setAvailableOnly] = useState(params.get("available") === "true");
  const [minRating, setMinRating] = useState<number | undefined>(params.get("minRating") === "4.8" ? 4.8 : params.get("minRating") === "4.5" ? 4.5 : undefined);
  const initialSort = params.get("sort") as FreelancerSort | null;
  const [sort, setSort] = useState<FreelancerSort>(initialSort && freelancerSortOptions.some(({ value }) => value === initialSort) ? initialSort : "RECOMMENDED");
  const { items: filtered, totalElements } = getFreelancerResults(query, category, availableOnly, minRating, sort);
  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set("keyword", query);
    if (category !== "ALL") next.set("category", category);
    if (availableOnly) next.set("available", "true");
    if (minRating) next.set("minRating", String(minRating));
    if (sort !== "RECOMMENDED") next.set("sort", sort);
    const suffix = next.toString();
    window.history.replaceState({}, "", `/freelancers${suffix ? `?${suffix}` : ""}`);
  }, [availableOnly, category, minRating, query, sort]);
  return (
    <><Header navigate={navigate} /><main className="search-page"><SearchHeader title="프리랜서 찾기" description="프로젝트에 맞는 기술과 경험을 가진 전문가를 찾아보세요." />
      <div className="section-shell search-toolbar"><div className="wide-search"><span>⌕</span><input aria-label="프리랜서 검색" placeholder="기술, 분야, 전문가 이름 검색" value={query} onChange={(event) => setQuery(event.target.value)} /></div><select aria-label="정렬" value={sort} onChange={(event) => setSort(event.target.value as FreelancerSort)}>{freelancerSortOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select></div>
      <div className="section-shell search-layout">
        <aside className="filter-panel"><div className="filter-heading"><strong>필터</strong><button onClick={() => { setCategory("ALL"); setAvailableOnly(false); setMinRating(undefined); setQuery(""); setSort("RECOMMENDED"); }}>초기화</button></div><div className="filter-block"><span>전문 분야</span><label><input type="radio" name="category" checked={category === "ALL"} onChange={() => setCategory("ALL")} />전체</label>{categories.map((item) => <label key={item.code}><input type="radio" name="category" checked={category === item.code} onChange={() => setCategory(item.code)} />{item.label}</label>)}</div><div className="filter-block"><span>작업 상태</span><label className="toggle-label"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} /><i></i>바로 작업 가능</label></div><div className="filter-block"><span>평점</span><label><input type="checkbox" checked={minRating === 4.5} onChange={() => setMinRating((value) => value === 4.5 ? undefined : 4.5)} />4.5 이상</label><label><input type="checkbox" checked={minRating === 4.8} onChange={() => setMinRating((value) => value === 4.8 ? undefined : 4.8)} />4.8 이상</label></div></aside>
        <section className="results-area"><div className="results-heading"><strong>{totalElements}명의 전문가</strong><span>검증된 경력과 실제 거래 후기를 확인하세요.</span></div>{filtered.length ? <div className="freelancer-grid search-grid">{filtered.map((freelancer) => <FreelancerCard key={freelancer.id} freelancer={freelancer} navigate={navigate} />)}</div> : <EmptyState title="검색 결과가 없습니다" description="검색어나 필터를 조금 넓혀보세요." />}</section>
      </div>
    </main><Footer navigate={navigate} /></>
  );
}

function ServicesPage({ navigate }: { navigate: Navigate }) {
  const params = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
  const initialCode = params.get("category") as CategoryCode | null;
  const [category, setCategory] = useState<CategoryCode | "ALL">(categories.some((item) => item.code === initialCode) ? initialCode! : "ALL");
  const [query, setQuery] = useState(params.get("keyword") ?? params.get("query") ?? "");
  const initialSort = params.get("sort") as ServiceSort | null;
  const [sort, setSort] = useState<ServiceSort>(initialSort && serviceSortOptions.some(({ value }) => value === initialSort) ? initialSort : "RECOMMENDED");
  const { items: filtered, totalElements } = getServiceResults(query, category, sort);
  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set("keyword", query);
    if (category !== "ALL") next.set("category", category);
    if (sort !== "RECOMMENDED") next.set("sort", sort);
    const suffix = next.toString();
    window.history.replaceState({}, "", `/services${suffix ? `?${suffix}` : ""}`);
  }, [category, query, sort]);
  return <><Header navigate={navigate} /><main className="search-page"><SearchHeader title="서비스 찾기" description="범위와 가격이 명확한 서비스를 비교하고 바로 의뢰하세요." />
    <div className="section-shell services-controls"><div className="wide-search"><span>⌕</span><input aria-label="서비스 검색" placeholder="어떤 결과물이 필요한가요?" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="category-tabs"><button className={category === "ALL" ? "active" : ""} onClick={() => setCategory("ALL")}>전체</button>{categories.map((item) => <button className={category === item.code ? "active" : ""} key={item.code} onClick={() => setCategory(item.code)}>{item.label}</button>)}</div></div>
    <section className="section-shell services-results"><div className="results-heading"><strong>{totalElements}개의 서비스</strong><select aria-label="서비스 정렬" value={sort} onChange={(event) => setSort(event.target.value as ServiceSort)}>{serviceSortOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select></div>{filtered.length ? <div className="service-grid service-search-grid">{filtered.map((service) => <ServiceCard key={service.id} service={service} navigate={navigate} />)}</div> : <EmptyState title="검색 결과가 없습니다" description="다른 카테고리나 검색어를 선택해보세요." />}</section>
  </main><Footer navigate={navigate} /></>;
}

function FreelancerDetailPage({ id, navigate, notify }: { id: string; navigate: Navigate; notify: Notify }) {
  const freelancer = findFreelancer(id);
  const category = findCategory(freelancer.categoryCode);
  const sellerServices = services.filter((service) => service.sellerId === freelancer.id);
  return <><Header navigate={navigate} /><main className="detail-page section-shell">
    <button className="back-link" onClick={() => navigate("/freelancers")}>← 전문가 목록</button>
    <section className="profile-hero"><div className="profile-main"><div className="avatar-xl" style={{ background: freelancer.avatarTone }}>{freelancer.initials}</div><div><span className="eyebrow">{category.label}</span><h1>{freelancer.name} <span className="verified-mark">✓</span></h1><p className="handle">@{freelancer.handle}</p><h2>{freelancer.headline}</h2><div className="profile-badges"><span>★ {freelancer.rating.toFixed(1)} · 후기 {freelancer.reviewCount}</span><span>거래 {freelancer.completedOrderCount}건</span><span>경력 {freelancer.careerYears}년</span></div></div></div>
      <aside className="profile-contact"><div><span>시작 금액</span><strong>{formatWon(freelancer.startingPrice)}~</strong></div><p><i className={freelancer.available ? "status-online" : "status-busy"}></i>{freelancer.available ? "지금 새 작업을 받을 수 있어요" : "현재 일정을 조율하고 있어요"}</p><button className="button-dark" onClick={() => openMessageWindow()}>문의하기</button><button className="button-outline" onClick={() => notify("찜한 전문가에 추가했습니다.")}>♡ 전문가 찜하기</button></aside>
    </section>
    <div className="profile-content"><div className="profile-body"><section><span className="section-label">ABOUT</span><h2>소개</h2><p className="large-copy">{freelancer.introduction}</p></section><section><span className="section-label">EXPERTISE</span><h2>기술과 전문 분야</h2><div className="expertise-list">{freelancer.skills.map((skill, index) => <div key={skill}><span>0{index + 1}</span><strong>{skill}</strong><p>실제 프로젝트에서 반복적으로 사용하며 결과를 검증한 핵심 기술입니다.</p></div>)}</div></section><section><span className="section-label">REVIEWS</span><h2>거래 후기</h2><ReviewQuote quote="일정과 진행 상황을 정말 명확하게 공유해주셨어요. 결과물도 기대 이상이었습니다." author="브랜드 웹사이트 의뢰인" /><ReviewQuote quote="질문을 잘 정리해주시고 선택지마다 장단점을 설명해주셔서 결정하기 편했습니다." author="서비스 MVP 의뢰인" /></section></div>
      <aside className="profile-aside"><span className="section-label">AT A GLANCE</span><dl><div><dt>평균 응답</dt><dd>{freelancer.responseTimeMinutes}분</dd></div><div><dt>본인인증</dt><dd>{freelancer.verificationStatus === "VERIFIED" ? "완료" : "미완료"}</dd></div><div><dt>작업 방식</dt><dd>원격</dd></div><div><dt>활동 시작</dt><dd>2022년</dd></div></dl></aside>
    </div>
    {sellerServices.length > 0 && <section className="related-section"><div className="section-heading horizontal"><h2>판매 중인 서비스</h2></div><div className="service-grid">{sellerServices.map((service) => <ServiceCard key={service.id} service={service} navigate={navigate} />)}</div></section>}
  </main><Footer navigate={navigate} /></>;
}

function ServiceDetailPage({ id, navigate }: { id: string; navigate: Navigate }) {
  const service = findService(id);
  const seller = findFreelancer(service.sellerId);
  const category = findCategory(service.categoryCode);
  const [selectedPackage, setSelectedPackage] = useState(1);
  return <><Header navigate={navigate} /><main className="detail-page section-shell">
    <button className="back-link" onClick={() => navigate("/services")}>← 서비스 목록</button>
    <section className="service-detail-hero"><div><span className="eyebrow">{category.label}</span><h1>{service.title}</h1><p>{service.summary}</p><div className="seller-line large"><span className="tiny-avatar" style={{ background: seller.avatarTone }}>{seller.initials}</span><strong>{seller.name}</strong><span className="verified-mark">✓</span><span>★ {service.rating.toFixed(1)} · 후기 {service.reviewCount}</span></div></div><div className="service-cover detail-cover" style={{ background: service.coverTone }}><span>{service.coverLabel}</span><div className="cover-code">{category.index} / CON</div></div></section>
    <div className="service-detail-layout"><div className="service-copy"><section><span className="section-label">SERVICE</span><h2>이런 결과물을 제공합니다</h2><p className="large-copy">좋은 결과물은 명확한 질문에서 시작합니다. 목표와 사용자를 먼저 이해하고, 일정마다 확인 가능한 결과를 공유하며 함께 완성합니다.</p><div className="deliverables"><div><span>01</span><strong>명확한 범위</strong><p>시작 전 작업 범위와 산출물을 문서로 합의합니다.</p></div><div><span>02</span><strong>과정 공유</strong><p>주요 단계마다 진행 상황을 확인할 수 있습니다.</p></div><div><span>03</span><strong>완료 후 지원</strong><p>최종 납품과 사용 안내까지 책임집니다.</p></div></div></section><section><span className="section-label">PROCESS</span><h2>작업 과정</h2><ol className="process-list"><li><span>01</span><div><strong>요구사항 확인</strong><p>문의 내용과 참고 자료를 바탕으로 목표를 정리합니다.</p></div></li><li><span>02</span><div><strong>일정 및 방향 합의</strong><p>작업 범위와 중간 확인 일정을 확정합니다.</p></div></li><li><span>03</span><div><strong>제작과 피드백</strong><p>정해진 단계마다 결과를 공유하고 피드백을 반영합니다.</p></div></li><li><span>04</span><div><strong>최종 납품</strong><p>합의된 형식으로 결과물과 안내를 전달합니다.</p></div></li></ol></section></div>
      <aside className="package-panel"><div className="package-tabs">{service.packages.map((item, index) => <button key={item.level} className={selectedPackage === index ? "active" : ""} onClick={() => setSelectedPackage(index)}>{item.level}</button>)}</div><div className="package-content"><div className="package-title"><strong>{service.packages[selectedPackage].name}</strong><span>{formatWon(service.packages[selectedPackage].price)}</span></div><p>핵심 요구사항을 정리하고 완성도 높은 결과물로 제공합니다.</p><div className="package-meta"><span>작업 {service.packages[selectedPackage].deliveryDays}일</span><span>수정 {service.packages[selectedPackage].revisions}회</span></div><ul>{service.packages[selectedPackage].features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul><button className="button-dark" onClick={() => openMessageWindow()}>구매 전 문의하기</button><button className="button-outline" onClick={() => navigate("/orders/order_001")}>바로 구매하기</button><small>결제금은 구매 확정 전까지 에스크로로 안전하게 보관됩니다.</small></div></aside>
    </div>
  </main><Footer navigate={navigate} /></>;
}

function ReviewQuote({ quote, author }: { quote: string; author: string }) {
  return <blockquote className="review-quote"><div>★★★★★</div><p>“{quote}”</p><footer>{author}</footer></blockquote>;
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><span>⌕</span><strong>{title}</strong><p>{description}</p></div>;
}

function AuthShell({ children, navigate, step }: { children: React.ReactNode; navigate: Navigate; step?: number }) {
  const previous = step === 2 ? "/auth/signup/terms" : step === 3 ? "/auth/signup/profile" : "/";
  return <main className="auth-page"><section className="auth-brand-panel"><Brand navigate={navigate} inverse /><div><span className="eyebrow light">A BETTER WAY TO WORK</span><h1>좋은 작업은<br />좋은 연결에서.</h1><p>여섯 분야의 검증된 전문가와<br />안전하게 프로젝트를 시작하세요.</p></div><span className="auth-footnote">CON · OUTSOURCE PLATFORM</span></section><section className="auth-content"><div className="auth-top"><button className="back-link" onClick={() => navigate(previous)}>← {step ? "이전 단계" : "홈으로"}</button>{step && <span>가입 진행 {step} / 4</span>}</div>{children}</section></main>;
}

function LoginPage({ navigate }: { navigate: Navigate }) {
  const recentProvider = useSyncExternalStore(subscribeToLoginProvider, getLastLoginProvider, () => null);

  const enterDemo = (provider: (typeof socialProviders)[number]) => {
    window.localStorage.setItem("con:last-login-provider", provider.id);

    const requestedReturnTo = new URLSearchParams(window.location.search).get("returnTo");
    if (requestedReturnTo?.startsWith("/") && !requestedReturnTo.startsWith("//")) {
      const destination = new URL(requestedReturnTo, window.location.origin);
      if (destination.origin === window.location.origin) {
        navigate(`${destination.pathname}${destination.search}`);
        return;
      }
    }
    navigate("/dashboard");
  };

  return <AuthShell navigate={navigate}><div className="auth-card quick-login-card"><span className="eyebrow">WELCOME TO CON</span><h2>3초 만에 시작하기</h2><p>자주 쓰는 계정으로 로그인하세요.<br />별도의 아이디나 비밀번호는 필요하지 않아요.</p><div className="social-login-stack">{socialProviders.map((provider) => <button key={provider.id} className={`social-login-button ${provider.id}`} onClick={() => enterDemo(provider)}><span className={`social-provider-icon ${provider.id}`} aria-hidden="true">{provider.id === "kakao" ? <i></i> : provider.id === "naver" ? "N" : "G"}</span><strong>{provider.label}로 계속하기</strong>{recentProvider === provider.id && <small>최근 사용</small>}</button>)}</div><p className="quick-login-helper">처음 방문하셨나요? <button className="text-button" onClick={() => navigate("/auth/signup/terms")}>회원가입 체험하기 →</button></p><div className="auth-divider"><span>안전한 로그인</span></div><p className="auth-note">CON은 간편 로그인 비밀번호를 저장하지 않습니다. 계속하면 서비스 이용약관과 개인정보 처리방침에 동의하게 됩니다.</p><div className="demo-note"><span>DEMO</span><p>버튼을 누르면 예시 계정으로 둘러볼 수 있어요. 실제 계정 연결이나 가입은 진행되지 않습니다.</p></div></div></AuthShell>;
}

function TermsPage({ navigate }: { navigate: Navigate }) {
  const [checks, setChecks] = useState([false, false, false]);
  const requiredComplete = checks[0] && checks[1];
  const toggleAll = (checked: boolean) => setChecks([checked, checked, checked]);
  return <AuthShell navigate={navigate} step={1}><div className="auth-card onboarding-card"><span className="eyebrow">STEP 01</span><h2>서비스 이용에<br />동의해주세요.</h2><label className="agreement-all"><input type="checkbox" checked={checks.every(Boolean)} onChange={(event) => toggleAll(event.target.checked)} /><span><strong>모두 동의합니다</strong><small>선택 동의를 포함한 모든 약관에 동의합니다.</small></span></label><div className="agreement-list"><label><input type="checkbox" checked={checks[0]} onChange={(event) => setChecks([event.target.checked, checks[1], checks[2]])} /><span><b>필수</b> 서비스 이용약관</span><button type="button">보기</button></label><label><input type="checkbox" checked={checks[1]} onChange={(event) => setChecks([checks[0], event.target.checked, checks[2]])} /><span><b>필수</b> 개인정보 수집 및 이용</span><button type="button">보기</button></label><label><input type="checkbox" checked={checks[2]} onChange={(event) => setChecks([checks[0], checks[1], event.target.checked])} /><span><em>선택</em> 혜택 및 소식 수신</span><button type="button">보기</button></label></div><button className="button-dark full" disabled={!requiredComplete} onClick={() => navigate("/auth/signup/profile")}>동의하고 계속하기</button></div></AuthShell>;
}

function SignupProfilePage({ navigate }: { navigate: Navigate }) {
  const [nickname, setNickname] = useState("한유진");
  const provider = useSyncExternalStore(subscribeToLoginProvider, getLastLoginProvider, () => null);
  const providerLabel = socialProviders.find(({ id }) => id === provider)?.label ?? "간편 로그인";
  return <AuthShell navigate={navigate} step={2}><div className="auth-card onboarding-card"><span className="eyebrow">STEP 02</span><h2>어떻게 불러드릴까요?</h2><p>CON에서 사용할 기본 정보를 확인해주세요.</p><div className="profile-setup"><div className="avatar-edit">YJ<button aria-label="프로필 사진 변경">＋</button></div><label><span>{providerLabel} 계정</span><input value="인증된 간편 로그인 계정" disabled readOnly /></label><label><span>닉네임</span><input value={nickname} onChange={(event) => setNickname(event.target.value)} maxLength={15} /><small>{nickname.length} / 15</small></label><fieldset><legend>주로 어떤 목적으로 이용하시나요?</legend><div className="choice-grid"><label><input type="radio" name="purpose" defaultChecked /><span><strong>의뢰하기</strong><small>전문가에게 작업을 맡길래요</small></span></label><label><input type="radio" name="purpose" /><span><strong>작업하기</strong><small>내 전문성을 판매할래요</small></span></label></div></fieldset></div><button className="button-dark full" disabled={!nickname.trim()} onClick={() => navigate("/auth/signup/verify")}>계속하기</button></div></AuthShell>;
}

function VerifyPage({ navigate, notify }: { navigate: Navigate; notify: Notify }) {
  return <AuthShell navigate={navigate} step={3}><div className="auth-card onboarding-card"><span className="eyebrow">STEP 03</span><h2>신뢰할 수 있는 거래를 위한<br />본인인증</h2><p>PASS 인증은 거래 당사자를 보호하고 안전한 정산에 사용됩니다.</p><div className="pass-card"><div className="pass-logo">PASS</div><div><strong>휴대전화 본인인증</strong><p>본인 명의의 휴대전화와 PASS 앱이 필요합니다.</p></div><span>약 1분</span></div><button className="button-dark full" onClick={() => notify("본인인증 체험 화면입니다. ‘다음에 인증하기’로 계속할 수 있어요.")}>PASS로 본인인증</button><button className="button-quiet full" onClick={() => navigate("/auth/signup/complete")}>다음에 인증하기</button><p className="auth-note centered">지금 건너뛰어도 서비스를 둘러볼 수 있으며, 마이페이지에서 언제든 다시 인증할 수 있습니다.</p></div></AuthShell>;
}

function SignupCompletePage({ navigate }: { navigate: Navigate }) {
  return <AuthShell navigate={navigate} step={4}><div className="auth-card complete-card"><div className="complete-mark">✓</div><span className="eyebrow">YOU ARE IN</span><h2>한유진님,<br />CON에 오신 것을 환영합니다.</h2><p>이제 좋은 전문가를 찾거나, 나의 전문성을 서비스로 등록할 수 있어요.</p><div className="complete-actions"><button className="button-dark" onClick={() => navigate("/freelancers")}>전문가 찾아보기</button><button className="button-outline" onClick={() => navigate("/seller/onboarding")}>프리랜서 시작하기</button></div><button className="button-quiet" onClick={() => navigate("/dashboard")}>대시보드로 이동 →</button></div></AuthShell>;
}

const dashboardNav = [["개요", "/dashboard"], ["메시지", "/messages/room_001"], ["주문 관리", "/orders"], ["쿠폰", "/my/coupons"], ["CON 지갑", "/my/wallet"], ["내 프로필", "/my/profile"]];

function WorkspaceShell({ navigate, path, title, children, seller = false }: { navigate: Navigate; path: string; title: string; children: React.ReactNode; seller?: boolean }) {
  const items = seller ? [["판매자 홈", "/seller/onboarding"], ["전문가 프로필", "/seller/profile"], ["서비스 관리", "/seller/services"], ["받은 요청", "/seller/requests"], ["진행 작업", "/seller/jobs"], ["수익·정산", "/seller/earnings"]] : dashboardNav;
  return <><Header navigate={navigate} /><main className="workspace section-shell"><aside className="workspace-sidebar"><div className="workspace-person"><span className="avatar-medium">YJ</span><div><strong>한유진</strong><small>{seller ? "프리랜서 모드" : "의뢰인 모드"}</small></div></div><button className="mode-switch" onClick={() => navigate(seller ? "/dashboard" : "/seller/onboarding")}><span>{seller ? "의뢰인" : "프리랜서"} 모드로 전환</span>↗</button><nav>{items.map(([label, href]) => <button key={href} className={path === href || (href !== "/dashboard" && path.startsWith(href)) ? "active" : ""} onClick={() => href.startsWith("/messages") ? openMessageWindow(href) : navigate(href)}><span>{label}</span><i>{href.startsWith("/messages") ? "↗" : "→"}</i></button>)}</nav><div className="verification-box"><span>본인인증 미완료</span><p>안전한 정산을 위해 PASS 인증을 완료해주세요.</p><button onClick={() => navigate("/auth/signup/verify")}>인증하기 →</button></div></aside><section className="workspace-main"><div className="workspace-title"><span className="eyebrow">MY CON</span><h1>{title}</h1></div>{children}</section></main></>;
}

function DashboardPage({ navigate }: { navigate: Navigate }) {
  return <WorkspaceShell navigate={navigate} path="/dashboard" title="좋은 아침이에요, 한유진님."><div className="dashboard-alert"><div><span className="pulse-dot"></span><strong>지금 확인할 작업이 2개 있어요.</strong><p>진행 중인 프로젝트의 새 메시지와 중간 결과물을 확인해주세요.</p></div><button onClick={() => navigate("/orders/order_001")}>확인하기 →</button></div><div className="stat-grid"><article><span>진행 중인 거래</span><strong>2<small>건</small></strong><em>납품 확인 1건</em></article><article><span>새 메시지</span><strong>4<small>개</small></strong><em>최근 1시간 이내</em></article><article><span>사용 가능 코인</span><strong>390,000<small>C</small></strong><em>에스크로 980,000C</em></article><article><span>보유 쿠폰</span><strong>3<small>장</small></strong><em>7일 내 만료 1장</em></article></div><section className="dashboard-section"><div className="dashboard-heading"><div><h2>진행 중인 거래</h2><span>2건</span></div><button onClick={() => navigate("/orders")}>전체 보기 →</button></div><div className="active-order-card"><div className="order-ident"><span>WEB DEVELOPMENT</span><strong>{activeOrder.title}</strong><small>{activeOrder.displayId} · 김도윤 전문가</small></div><div className="order-progress"><div><span>작업 진행률</span><strong>{activeOrder.progress}%</strong></div><i><b style={{ width: `${activeOrder.progress}%` }}></b></i><small>8월 13일 납품 예정</small></div><button onClick={() => navigate(`/orders/${activeOrder.id}`)}>워크스페이스 열기 →</button></div></section><div className="dashboard-columns"><section className="dashboard-section"><div className="dashboard-heading"><div><h2>최근 메시지</h2></div><button onClick={() => openMessageWindow()}>메시지함 ↗</button></div>{messageRooms.slice(0, 2).map((room) => <button className="message-preview" key={room.id} onClick={() => openMessageWindow(`/messages/${room.id}`)}><span className="mini-avatar">{room.partnerInitials}</span><div><strong>{room.partnerName}<small>{room.context}</small></strong><p>{room.messages.at(-1)?.body}</p></div><time>{room.updatedAt}</time></button>)}</section><section className="dashboard-section coin-summary"><div className="dashboard-heading"><div><h2>CON 지갑</h2></div><button onClick={() => navigate("/my/wallet")}>내역 →</button></div><span>사용 가능</span><strong>390,000 C</strong><div><button className="button-dark" onClick={() => navigate("/my/wallet/charge")}>충전</button><button className="button-outline" onClick={() => navigate("/my/wallet/withdraw")}>출금</button></div></section></div></WorkspaceShell>;
}

function MessagesPage({ navigate, path, notify }: { navigate: Navigate; path: string; notify: Notify }) {
  const roomId = path.split("/")[2] || "room_001";
  const room = messageRooms.find((item) => item.id === roomId) ?? messageRooms[0];
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const send = (event: FormEvent) => { event.preventDefault(); if (!draft.trim()) return; setSent((items) => [...items, draft]); setDraft(""); };
  return <main className="message-window"><header className="message-window-header"><div className="message-window-brand"><Brand navigate={navigate} /><span>메시지</span></div><div><span className="status-online"></span><strong>상담 가능</strong><button onClick={() => window.close()}>창 닫기</button></div></header><div className="messenger"><aside className="room-list"><div className="room-search"><input placeholder="대화 검색" aria-label="대화 검색" /></div>{messageRooms.map((item) => <button key={item.id} className={item.id === room.id ? "active" : ""} onClick={() => navigate(`/messages/${item.id}`)}><span className="mini-avatar">{item.partnerInitials}</span><div><strong>{item.partnerName}<time>{item.updatedAt}</time></strong><small>{item.context}</small><p>{item.messages.at(-1)?.body}</p></div>{item.unreadCount > 0 && <b>{item.unreadCount}</b>}</button>)}</aside><section className="conversation"><header><div><strong>{room.partnerName}</strong><span>{room.context}</span></div><button onClick={() => notify("프로젝트 요약을 열었습니다.")}>프로젝트 정보</button></header><div className="message-stream"><div className="date-divider">오늘</div>{room.messages.map((message) => <div key={message.id} className={`bubble-row ${message.sender === "ME" ? "me" : ""}`}><div className="message-bubble">{message.body}</div><time>{message.createdAt}</time></div>)}{sent.map((body, index) => <div key={`${body}-${index}`} className="bubble-row me"><div className="message-bubble">{body}</div><time>방금</time></div>)}</div><form className="message-compose" onSubmit={send}><div><button type="button" onClick={() => notify("데모에서는 파일이 업로드되지 않습니다.")}>＋ 파일</button><button type="button" onClick={() => notify("견적서 작성 화면을 준비 중입니다.")}>견적서</button></div><textarea aria-label="메시지 입력" placeholder="메시지를 입력하세요" value={draft} onChange={(event) => setDraft(event.target.value)} /><button className="send-button" type="submit">보내기 →</button></form></section></div></main>;
}

function OrdersPage({ navigate, path }: { navigate: Navigate; path: string }) {
  if (path !== "/orders" && path.split("/")[2]) return <OrderDetailPage navigate={navigate} />;
  return <WorkspaceShell navigate={navigate} path="/orders" title="주문 관리"><div className="category-tabs order-tabs"><button className="active">전체 4</button><button>작업 중 2</button><button>납품 확인 1</button><button>완료 1</button></div><div className="order-list"><button onClick={() => navigate("/orders/order_001")}><div><span className="status-badge active">작업 중</span><strong>{activeOrder.title}</strong><small>{activeOrder.displayId} · 김도윤 전문가</small></div><div><span>{formatWon(activeOrder.amount)}</span><strong>8월 13일 납품 예정</strong></div><i>→</i></button><button><div><span className="status-badge delivered">납품 확인</span><strong>브랜드 소개 영상 편집</strong><small>CON-260724-1821 · 이수아 전문가</small></div><div><span>390,000원</span><strong>확정 대기 중</strong></div><i>→</i></button><button><div><span className="status-badge done">거래 완료</span><strong>마인크래프트 퀘스트 스크립트</strong><small>CON-260711-1754 · 오세진 전문가</small></div><div><span>180,000원</span><strong>7월 18일 완료</strong></div><i>→</i></button></div></WorkspaceShell>;
}

function OrderDetailPage({ navigate }: { navigate: Navigate }) {
  const stages = ["결제 완료", "에스크로 보관", "작업 진행", "납품", "구매 확정", "정산 완료"];
  return <WorkspaceShell navigate={navigate} path="/orders" title="거래 워크스페이스"><button className="back-link" onClick={() => navigate("/orders")}>← 주문 목록</button><div className="order-detail-head"><div><span className="status-badge active">작업 중</span><h2>{activeOrder.title}</h2><p>{activeOrder.displayId} · 김도윤 전문가</p></div><div><span>결제 금액</span><strong>{formatWon(activeOrder.amount)}</strong></div></div><div className="escrow-flow">{stages.map((stage, index) => <div key={stage} className={index <= 2 ? "complete" : ""}><i>{index < 2 ? "✓" : index + 1}</i><span>{stage}</span>{index < stages.length - 1 && <b></b>}</div>)}</div><div className="order-layout"><section><div className="order-panel"><div className="dashboard-heading"><div><h2>작업 현황</h2></div><span>납품까지 13일</span></div><div className="milestone"><div className="done"><i>✓</i><div><strong>요구사항 및 자료 확인</strong><p>7월 29일 완료</p></div></div><div className="done"><i>✓</i><div><strong>정보 구조 및 와이어프레임</strong><p>7월 31일 완료</p></div></div><div className="current"><i>3</i><div><strong>디자인 및 프론트엔드 개발</strong><p>현재 진행 중 · 8월 8일까지</p></div></div><div><i>4</i><div><strong>최종 검수 및 납품</strong><p>8월 13일 예정</p></div></div></div></div><div className="order-panel"><div className="dashboard-heading"><div><h2>최근 활동</h2></div><button onClick={() => openMessageWindow()}>대화 열기 ↗</button></div><div className="activity-item"><span className="mini-avatar">DY</span><div><strong>김도윤 전문가가 메시지를 보냈습니다.</strong><p>1차 정보 구조와 작업 일정을 공유드렸습니다.</p><small>오늘 오전 10:18</small></div></div><div className="activity-item"><span className="file-icon">F</span><div><strong>새 파일이 등록되었습니다.</strong><p>CON_IA_v1.2.pdf · 2.4MB</p><small>어제 오후 5:42</small></div></div></div></section><aside className="order-summary"><h3>거래 정보</h3><dl><div><dt>전문가</dt><dd>김도윤</dd></div><div><dt>서비스</dt><dd>STANDARD</dd></div><div><dt>작업 시작</dt><dd>2026. 07. 29</dd></div><div><dt>납품 예정</dt><dd>2026. 08. 13</dd></div><div><dt>수정 횟수</dt><dd>0 / 3회</dd></div></dl><div className="escrow-notice"><strong>에스크로 보관 중</strong><p>구매 확정 전까지 결제금은 전문가에게 지급되지 않습니다.</p></div><button className="button-dark">중간 결과물 확인</button><button className="button-outline" onClick={() => openMessageWindow()}>거래 문의</button></aside></div></WorkspaceShell>;
}

function ProjectCreatePage({ navigate, notify }: { navigate: Navigate; notify: Notify }) {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<CategoryCode>("WEB_DEVELOPMENT");
  const [title, setTitle] = useState("");
  const submit = (event: FormEvent) => { event.preventDefault(); if (step < 4) setStep((value) => value + 1); else { notify("프로젝트 등록 체험을 완료했습니다."); navigate("/dashboard"); } };
  return <><Header navigate={navigate} /><main className="project-create section-shell"><div className="project-create-head"><div><span className="eyebrow">NEW PROJECT</span><h1>어떤 프로젝트를<br />시작하시나요?</h1><p>필요한 내용을 알려주시면 알맞은 전문가가<br />더 정확한 견적을 보낼 수 있어요.</p></div><div className="step-indicator">{[1, 2, 3, 4].map((item) => <div className={item <= step ? "active" : ""} key={item}><span>{item}</span><small>{["기본 정보", "상세 내용", "예산·일정", "최종 확인"][item - 1]}</small></div>)}</div></div><form className="project-form" onSubmit={submit}><div className="form-step-label"><span>STEP 0{step}</span><strong>{["프로젝트의 기본 정보를 알려주세요.", "필요한 작업을 구체적으로 설명해주세요.", "예산과 일정을 알려주세요.", "입력한 내용을 확인해주세요."][step - 1]}</strong></div>{step === 1 && <div className="form-fields"><label><span>프로젝트 제목</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="예: 신규 브랜드 소개 웹사이트 개발" /><small>전문가가 한눈에 이해할 수 있도록 작성해주세요.</small></label><fieldset><legend>전문 분야</legend><div className="category-choice-grid">{categories.map((item) => <label key={item.code} style={{ background: category === item.code ? item.accent : undefined }}><input type="radio" name="project-category" checked={category === item.code} onChange={() => setCategory(item.code)} /><span>{item.index}</span><strong>{item.label}</strong></label>)}</div></fieldset></div>}{step === 2 && <div className="form-fields"><label><span>프로젝트 설명</span><textarea rows={8} placeholder="프로젝트의 목적, 필요한 기능, 원하는 결과물을 자세히 적어주세요." defaultValue="신규 서비스 출시를 위한 브랜드 웹사이트가 필요합니다. 제품 소개, 주요 기능, 요금제, 문의 페이지를 포함하고 싶습니다." /></label><label><span>참고 자료</span><div className="upload-box"><strong>＋ 파일 추가</strong><p>기획서, 레퍼런스 이미지 등을 첨부해주세요.</p><small>최대 10개 · 파일당 50MB</small></div></label></div>}{step === 3 && <div className="form-fields split-fields"><label><span>최소 예산</span><input type="number" defaultValue={500000} /><small>원</small></label><label><span>최대 예산</span><input type="number" defaultValue={1200000} /><small>원</small></label><label><span>희망 시작일</span><input type="date" defaultValue="2026-08-05" /></label><label><span>희망 완료일</span><input type="date" defaultValue="2026-08-28" /></label></div>}{step === 4 && <div className="project-review"><div><span>프로젝트 제목</span><strong>{title || "신규 브랜드 소개 웹사이트 개발"}</strong></div><div><span>전문 분야</span><strong>{findCategory(category).label}</strong></div><div><span>예상 예산</span><strong>500,000원 — 1,200,000원</strong></div><div><span>희망 기간</span><strong>2026. 08. 05 — 2026. 08. 28</strong></div><p>프로젝트 등록 과정을 확인하는 데모입니다. 입력한 내용은 실제로 등록되지 않습니다.</p></div>}<div className="form-actions">{step > 1 && <button type="button" className="button-outline" onClick={() => setStep((value) => value - 1)}>이전</button>}<button type="submit" className="button-dark" disabled={step === 1 && !title.trim()}>{step === 4 ? "프로젝트 등록하기" : "다음 단계"} →</button></div></form></main></>;
}

function MyPage({ navigate, path, notify }: { navigate: Navigate; path: string; notify: Notify }) {
  const section = path.split("/")[2] || "profile";
  const titleMap: Record<string, string> = { profile: "내 프로필", account: "계정 설정", coupons: "보유 쿠폰", wallet: "CON 지갑", orders: "주문 관리", reviews: "후기 관리", notifications: "알림 설정" };
  return <WorkspaceShell navigate={navigate} path={path} title={titleMap[section] ?? "마이 CON"}>{section === "profile" || section === "account" ? <ProfileSettings notify={notify} /> : section === "coupons" ? <CouponsPage /> : section === "wallet" ? <WalletPage navigate={navigate} path={path} notify={notify} /> : section === "reviews" ? <ReviewsPage notify={notify} /> : <EmptyState title="준비된 항목이 없습니다" description="새로운 활동이 생기면 이곳에서 확인할 수 있어요." />}</WorkspaceShell>;
}

function ProfileSettings({ notify }: { notify: Notify }) {
  return <form className="settings-form" onSubmit={(event) => { event.preventDefault(); notify("프로필 변경사항을 저장했습니다."); }}><div className="settings-section"><div><h2>기본 정보</h2><p>다른 사용자에게 표시되는 정보입니다.</p></div><div className="settings-fields"><div className="profile-photo-row"><div className="avatar-edit">YJ<button type="button">＋</button></div><button type="button" className="button-outline small">이미지 변경</button></div><label><span>닉네임</span><input defaultValue="한유진" /></label><label><span>한 줄 소개</span><input placeholder="나를 소개하는 문장을 입력하세요" /></label></div></div><div className="settings-section"><div><h2>연결 계정</h2><p>간편 로그인 계정으로 로그인하고 있습니다.</p></div><div className="settings-fields"><label><span>로그인 계정</span><input value="연결된 간편 로그인 계정" disabled readOnly /></label><div className="verification-row"><div><span>PASS 본인인증</span><strong>미인증</strong><p>현재 개발 단계에서는 인증을 나중에 진행할 수 있습니다.</p></div><button type="button" className="button-outline small">인증하기</button></div></div></div><div className="settings-save"><button className="button-dark">변경사항 저장</button></div></form>;
}

function CouponsPage() {
  return <><div className="coupon-summary"><div><span>사용 가능 쿠폰</span><strong>3장</strong></div><div><span>총 할인 가능 금액</span><strong>80,000원</strong></div><form onSubmit={noopSubmit}><input placeholder="쿠폰 코드를 입력하세요" /><button className="button-dark">쿠폰 등록</button></form></div><div className="coupon-list"><article><div><span>WELCOME</span><strong>30,000원 할인</strong><p>첫 프로젝트 300,000원 이상 결제 시</p></div><aside><small>2026.08.07까지</small><b>D-7</b></aside></article><article><div><span>VIDEO WEEK</span><strong>10% 할인</strong><p>영상 편집·모션그래픽 카테고리 전용 · 최대 50,000원</p></div><aside><small>2026.08.31까지</small><b>D-31</b></aside></article><article><div><span>CON PLUS</span><strong>수수료 무료</strong><p>프로젝트 등록 수수료 1회 면제</p></div><aside><small>2026.09.15까지</small><b>D-46</b></aside></article></div></>;
}

function WalletPage({ navigate, path, notify }: { navigate: Navigate; path: string; notify: Notify }) {
  if (path.endsWith("/charge")) return <WalletCharge navigate={navigate} notify={notify} />;
  if (path.endsWith("/withdraw")) return <WalletWithdraw navigate={navigate} notify={notify} />;
  return <><div className="wallet-hero"><div><span>사용 가능한 CON 코인</span><strong>390,000 <small>C</small></strong><p>1 CON = 1원 · 에스크로 보관 중 980,000 C</p></div><div><button className="button-light" onClick={() => navigate("/my/wallet/charge")}>코인 충전</button><button className="button-outline light-outline" onClick={() => navigate("/my/wallet/withdraw")}>출금 신청</button></div></div><div className="dashboard-section transactions"><div className="dashboard-heading"><div><h2>거래 내역</h2></div><select><option>전체 내역</option><option>충전</option><option>결제·에스크로</option><option>정산·출금</option></select></div>{walletTransactions.map((item) => <div className="transaction-row" key={item.id}><span className={`transaction-icon ${item.amount > 0 ? "plus" : "minus"}`}>{item.amount > 0 ? "+" : "−"}</span><div><strong>{item.title}</strong><small>2026. 07. {item.id === "tx_004" ? "25" : "29"} · 처리 완료</small></div><b className={item.amount > 0 ? "positive" : ""}>{item.amount > 0 ? "+" : ""}{item.amount.toLocaleString("ko-KR")} C</b></div>)}</div></>;
}

function WalletCharge({ navigate, notify }: { navigate: Navigate; notify: Notify }) {
  const [amount, setAmount] = useState(100000);
  return <div className="payment-page"><button className="back-link" onClick={() => navigate("/my/wallet")}>← 지갑으로</button><div className="payment-layout"><form onSubmit={(event) => { event.preventDefault(); notify(`${formatWon(amount)} 충전 체험입니다. 실제 결제는 발생하지 않습니다.`); }}><h2>충전 금액</h2><div className="amount-display"><strong>{amount.toLocaleString("ko-KR")}</strong><span>원</span></div><div className="amount-buttons">{[50000, 100000, 300000, 500000].map((value) => <button type="button" className={amount === value ? "active" : ""} key={value} onClick={() => setAmount(value)}>+{value / 10000}만원</button>)}</div><h2>결제 수단</h2><label className="payment-method"><input type="radio" name="payment" defaultChecked /><span><strong>신용·체크카드</strong><small>등록된 카드 또는 새 카드로 결제</small></span></label><label className="payment-method"><input type="radio" name="payment" /><span><strong>간편결제</strong><small>카카오페이 · 네이버페이 · 토스페이</small></span></label><button className="button-dark full">{formatWon(amount)} 결제하기</button></form><aside><h3>충전 요약</h3><dl><div><dt>충전 금액</dt><dd>{formatWon(amount)}</dd></div><div><dt>결제 수수료</dt><dd>0원</dd></div><div><dt>충전 후 잔액</dt><dd>{(390000 + amount).toLocaleString("ko-KR")} C</dd></div></dl><p>충전 과정을 확인하는 데모입니다. 실제 결제나 잔액 변경은 발생하지 않습니다.</p></aside></div></div>;
}

function WalletWithdraw({ navigate, notify }: { navigate: Navigate; notify: Notify }) {
  return <div className="payment-page"><button className="back-link" onClick={() => navigate("/my/wallet")}>← 지갑으로</button><div className="payment-layout"><form onSubmit={(event) => { event.preventDefault(); notify("출금 신청 체험입니다. 실제 출금은 발생하지 않습니다."); }}><h2>출금 신청</h2><label><span>출금 가능 금액</span><input value="390,000 C" disabled readOnly /></label><label><span>출금 금액</span><input type="number" defaultValue={300000} /></label><label><span>입금 계좌</span><select><option>국민은행 123456-**-****** · 한유진</option></select></label><div className="escrow-notice"><strong>PASS 본인인증이 필요합니다</strong><p>출금 과정을 확인하는 데모입니다. 실제 출금이나 본인인증은 진행되지 않습니다.</p></div><button className="button-dark full">출금 신청하기</button></form><aside><h3>출금 안내</h3><dl><div><dt>예상 출금액</dt><dd>300,000원</dd></div><div><dt>출금 수수료</dt><dd>0원</dd></div><div><dt>예상 입금일</dt><dd>영업일 기준 1–2일</dd></div></dl></aside></div></div>;
}

function ReviewsPage({ notify }: { notify: Notify }) {
  return <><div className="category-tabs order-tabs"><button className="active">작성 가능 1</button><button>작성 완료 3</button><button>받은 후기 2</button></div><div className="review-write-card"><div className="service-cover mini-cover" style={{ background: "#ffc8cd" }}><span>CUT / RHYTHM</span></div><div><span>거래가 완료되었어요</span><strong>브랜드 소개 영상 편집</strong><p>이수아 전문가 · 2026. 07. 28 완료</p></div><button className="button-dark" onClick={() => notify("후기 작성 창을 열었습니다.")}>후기 작성</button></div></>;
}

function SellerPage({ navigate, path, notify }: { navigate: Navigate; path: string; notify: Notify }) {
  const section = path.split("/")[2] || "onboarding";
  const titleMap: Record<string, string> = { onboarding: "프리랜서 홈", profile: "전문가 프로필", services: "서비스 관리", requests: "받은 요청", jobs: "진행 작업", earnings: "수익·정산" };
  return <WorkspaceShell navigate={navigate} path={path} title={titleMap[section] ?? "프리랜서 CON"} seller>{section === "onboarding" ? <SellerHome navigate={navigate} /> : section === "profile" ? <SellerProfile notify={notify} /> : section === "services" ? <SellerServices navigate={navigate} path={path} notify={notify} /> : section === "requests" ? <SellerRequests /> : section === "jobs" ? <SellerJobs navigate={navigate} /> : <SellerEarnings navigate={navigate} />}</WorkspaceShell>;
}

function SellerHome({ navigate }: { navigate: Navigate }) {
  return <><div className="seller-status"><div><span className="eyebrow">SELLER PROFILE</span><h2>전문가 활동 준비가<br />75% 완료되었어요.</h2><p>본인인증과 정산 계좌를 등록하면 서비스 판매를 시작할 수 있습니다.</p><div className="seller-progress"><i><b style={{ width: "75%" }}></b></i><strong>75%</strong></div></div><div className="checklist"><div className="done"><i>✓</i><span><strong>기본 프로필</strong><small>완료</small></span></div><div className="done"><i>✓</i><span><strong>전문 분야와 기술</strong><small>완료</small></span></div><button onClick={() => navigate("/auth/signup/verify")}><i>3</i><span><strong>PASS 본인인증</strong><small>인증하기 →</small></span></button><button onClick={() => navigate("/my/wallet/withdraw")}><i>4</i><span><strong>정산 계좌</strong><small>등록하기 →</small></span></button></div></div><div className="stat-grid seller-stats"><article><span>이번 달 수익</span><strong>340,000<small>원</small></strong><em>전월 대비 +12%</em></article><article><span>새로운 요청</span><strong>3<small>건</small></strong><em>오늘 도착 1건</em></article><article><span>진행 중 작업</span><strong>1<small>건</small></strong><em>8월 4일 납품</em></article><article><span>프로필 조회</span><strong>284<small>회</small></strong><em>최근 7일</em></article></div><section className="seller-guide"><div><span className="eyebrow">NEXT STEP</span><h2>첫 서비스를 등록해보세요.</h2><p>가격과 작업 범위가 명확한 서비스는 의뢰인의 결정을 더 빠르게 만듭니다.</p></div><button className="button-dark" onClick={() => navigate("/seller/services/new")}>새 서비스 등록 →</button></section></>;
}

function SellerProfile({ notify }: { notify: Notify }) {
  return <form className="settings-form" onSubmit={(event) => { event.preventDefault(); notify("전문가 프로필을 저장했습니다."); }}><div className="settings-section"><div><h2>공개 프로필</h2><p>의뢰인이 전문가를 탐색할 때 보게 되는 정보입니다.</p></div><div className="settings-fields"><div className="profile-photo-row"><div className="avatar-edit seller-avatar">YJ<button type="button">＋</button></div><button type="button" className="button-outline small">이미지 변경</button></div><label><span>대표 직무</span><input defaultValue="프론트엔드 개발자" /></label><label><span>전문가 한 줄 소개</span><input defaultValue="사용자의 행동을 설계하는 웹을 만듭니다" /></label><label><span>상세 소개</span><textarea rows={6} defaultValue="React와 TypeScript를 중심으로 확장 가능한 웹 서비스를 개발합니다." /></label></div></div><div className="settings-section"><div><h2>전문 분야</h2><p>대표 카테고리와 기술을 설정해주세요.</p></div><div className="settings-fields"><label><span>대표 카테고리</span><select defaultValue="WEB_DEVELOPMENT">{categories.map((item) => <option value={item.code} key={item.code}>{item.label}</option>)}</select></label><label><span>기술 태그</span><input defaultValue="React, TypeScript, Next.js" /></label></div></div><div className="settings-save"><button className="button-dark">프로필 저장</button></div></form>;
}

function SellerServices({ navigate, path, notify }: { navigate: Navigate; path: string; notify: Notify }) {
  if (path.endsWith("/new") || path.endsWith("/edit")) return <ServiceEditor navigate={navigate} notify={notify} />;
  return <><div className="list-actions"><div className="category-tabs order-tabs"><button className="active">전체 2</button><button>판매 중 1</button><button>임시 저장 1</button></div><button className="button-dark" onClick={() => navigate("/seller/services/new")}>＋ 새 서비스</button></div><div className="seller-service-list"><article><div className="service-cover mini-cover" style={{ background: "#dfff55" }}><span>BUILD / WEB</span></div><div><span className="status-badge active">판매 중</span><strong>전환을 설계한 브랜드 웹사이트를 개발합니다</strong><small>조회 184 · 문의 12 · 판매 4</small></div><strong>480,000원~</strong><button onClick={() => navigate("/seller/services/service_001/edit")}>관리 →</button></article><article><div className="service-cover mini-cover" style={{ background: "#c6e8ff" }}><span>APP / MVP</span></div><div><span className="status-badge">임시 저장</span><strong>React Native로 빠르게 MVP 앱을 개발합니다</strong><small>등록 정보를 완성해주세요.</small></div><strong>미정</strong><button onClick={() => navigate("/seller/services/service_002/edit")}>계속 작성 →</button></article></div></>;
}

function ServiceEditor({ navigate, notify }: { navigate: Navigate; notify: Notify }) {
  const [step, setStep] = useState(1);
  return <div className="service-editor"><button className="back-link" onClick={() => navigate("/seller/services")}>← 서비스 관리</button><div className="editor-head"><div><span className="eyebrow">NEW SERVICE</span><h2>새 서비스 등록</h2></div><span>임시 저장됨 · 방금</span></div><div className="editor-tabs">{["기본 정보", "가격 패키지", "상세 설명", "미리보기"].map((item, index) => <button className={step === index + 1 ? "active" : ""} key={item} onClick={() => setStep(index + 1)}><span>0{index + 1}</span>{item}</button>)}</div><form className="editor-form" onSubmit={(event) => { event.preventDefault(); if (step < 4) setStep((value) => value + 1); else notify("서비스 등록 체험을 완료했습니다."); }}>{step === 1 && <><label><span>서비스 제목</span><input defaultValue="전환을 설계한 브랜드 웹사이트를 개발합니다" /></label><label><span>카테고리</span><select defaultValue="WEB_DEVELOPMENT">{categories.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</select></label><label><span>한 줄 설명</span><textarea rows={4} defaultValue="기획부터 반응형 퍼블리싱, 관리자 연동까지 한 번에 진행합니다." /></label></>}{step === 2 && <div className="package-editor-grid">{["BASIC", "STANDARD", "PREMIUM"].map((level, index) => <section key={level}><span>{level}</span><label>패키지명<input defaultValue={["랜딩", "브랜드", "프로덕트"][index]} /></label><label>가격<input type="number" defaultValue={[480000, 980000, 1900000][index]} /></label><label>작업일<input type="number" defaultValue={[7, 14, 24][index]} /></label><label>수정 횟수<input type="number" defaultValue={[2, 3, 5][index]} /></label></section>)}</div>}{step === 3 && <><label><span>상세 설명</span><textarea rows={10} defaultValue="목표와 사용자를 먼저 이해하고, 일정마다 확인 가능한 결과를 공유하며 함께 완성합니다." /></label><label><span>구매 전 준비사항</span><textarea rows={5} placeholder="구매자가 미리 준비해야 할 내용을 작성하세요." /></label></>}{step === 4 && <div className="project-review"><div><span>서비스</span><strong>전환을 설계한 브랜드 웹사이트를 개발합니다</strong></div><div><span>카테고리</span><strong>웹 개발</strong></div><div><span>가격 범위</span><strong>480,000원 — 1,900,000원</strong></div><p>서비스 등록 과정을 확인하는 데모입니다. 입력한 내용은 실제로 등록되거나 공개되지 않습니다.</p></div>}<div className="form-actions"><button type="button" className="button-outline" onClick={() => notify("임시 저장했습니다.")}>임시 저장</button><button className="button-dark">{step === 4 ? "서비스 등록" : "다음"} →</button></div></form></div>;
}

function SellerRequests() {
  return <div className="request-list"><article><div><span className="status-badge active">NEW</span><strong>교육 플랫폼 랜딩 페이지 개발 문의</strong><p>React 기반 · 예산 800,000원 — 1,200,000원</p><small>최서연 의뢰인 · 12분 전</small></div><aside><span>응답 기한</span><strong>23시간 48분</strong><button className="button-dark" onClick={() => openMessageWindow()}>내용 확인 ↗</button></aside></article><article><div><span className="status-badge">검토 중</span><strong>기존 쇼핑몰 프론트엔드 개선</strong><p>Next.js 마이그레이션 · 예산 협의</p><small>이현수 의뢰인 · 어제</small></div><aside><span>응답 기한</span><strong>1일 4시간</strong><button className="button-outline">견적 작성</button></aside></article></div>;
}

function SellerJobs({ navigate }: { navigate: Navigate }) {
  return <div className="order-list"><button onClick={() => navigate("/orders/order_001")}><div><span className="status-badge active">작업 중</span><strong>브랜드 웹사이트 구축</strong><small>한유진 의뢰인 · CON-260729-1842</small></div><div><span>980,000원</span><strong>8월 13일 납품 예정</strong></div><i>→</i></button><button><div><span className="status-badge delivered">납품 대기</span><strong>프로덕트 소개 랜딩 페이지</strong><small>김하나 의뢰인 · CON-260721-1798</small></div><div><span>480,000원</span><strong>내일 납품</strong></div><i>→</i></button></div>;
}

function SellerEarnings({ navigate }: { navigate: Navigate }) {
  return <><div className="earnings-hero"><div><span>출금 가능 금액</span><strong>340,000원</strong><button className="button-dark" onClick={() => navigate("/my/wallet/withdraw")}>출금 신청</button></div><div><span>정산 예정</span><strong>882,000원</strong><small>에스크로 거래 1건</small></div><div><span>누적 수익</span><strong>4,280,000원</strong><small>완료 거래 12건</small></div></div><div className="earnings-chart"><div className="dashboard-heading"><div><h2>월별 수익</h2></div><select><option>최근 6개월</option></select></div><div className="bar-chart">{[38, 52, 44, 72, 58, 85].map((value, index) => <div key={index}><i style={{ height: `${value}%` }}><span>{value * 10000 / 2}원</span></i><small>{index + 2}월</small></div>)}</div></div></>;
}

function NotFoundPage({ navigate }: { navigate: Navigate }) {
  return <><Header navigate={navigate} /><main className="not-found"><span>404</span><h1>페이지를 찾지 못했습니다.</h1><p>주소가 변경되었거나 존재하지 않는 페이지예요.</p><button className="button-dark" onClick={() => navigate("/")}>홈으로 돌아가기</button></main></>;
}

export function SiteApp() {
  const { path, routeKey, navigate } = useSpaPath();
  const [toast, setToast] = useState("");
  const notify: Notify = (message) => { setToast(message); window.setTimeout(() => setToast(""), 2800); };
  let page: React.ReactNode;
  if (path === "/") page = <HomePage navigate={navigate} />;
  else if (path === "/freelancers") page = <FreelancerSearchPage navigate={navigate} />;
  else if (path.startsWith("/freelancers/")) page = <FreelancerDetailPage id={path.split("/")[2]} navigate={navigate} notify={notify} />;
  else if (path === "/services") page = <ServicesPage navigate={navigate} />;
  else if (path.startsWith("/services/")) page = <ServiceDetailPage id={path.split("/")[2]} navigate={navigate} />;
  else if (path === "/auth/login") page = <LoginPage navigate={navigate} />;
  else if (path === "/auth/signup/terms") page = <TermsPage navigate={navigate} />;
  else if (path === "/auth/signup/profile") page = <SignupProfilePage navigate={navigate} />;
  else if (path === "/auth/signup/verify") page = <VerifyPage navigate={navigate} notify={notify} />;
  else if (path === "/auth/signup/complete") page = <SignupCompletePage navigate={navigate} />;
  else if (path === "/dashboard") page = <DashboardPage navigate={navigate} />;
  else if (path.startsWith("/messages")) page = <MessagesPage navigate={navigate} path={path} notify={notify} />;
  else if (path.startsWith("/orders")) page = <OrdersPage navigate={navigate} path={path} />;
  else if (path === "/projects/new") page = <ProjectCreatePage navigate={navigate} notify={notify} />;
  else if (path.startsWith("/my/")) page = <MyPage navigate={navigate} path={path} notify={notify} />;
  else if (path.startsWith("/seller/")) page = <SellerPage navigate={navigate} path={path} notify={notify} />;
  else page = <NotFoundPage navigate={navigate} />;
  return <><Fragment key={routeKey}>{page}</Fragment>{toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}</>;
}
