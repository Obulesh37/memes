import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import ReactMarkdown from "react-markdown";
import './index.css';

// Data files (static content)
const taxData = {
  taxSlabs: [
    { type: 'General', slabs: [{ range: '0 - ₹2.5 Lakhs', rate: '0%' }, { range: '₹2.5 Lakhs - ₹5 Lakhs', rate: '5%' }, { range: '₹5 Lakhs - ₹10 Lakhs', rate: '20%' }, { range: '₹10 Lakhs+', rate: '30%' }] },
    { type: 'Senior Citizens (60-80 yrs)', slabs: [{ range: '0 - ₹3 Lakhs', rate: '0%' }, { range: '₹3 Lakhs - ₹5 Lakhs', rate: '5%' }, { range: '₹5 Lakhs - ₹10 Lakhs', rate: '20%' }, { range: '₹10 Lakhs+', rate: '30%' }] },
    { type: 'Super Senior Citizens (80+ yrs)', slabs: [{ range: '0 - ₹5 Lakhs', rate: '0%' }, { range: '₹5 Lakhs - ₹10 Lakhs', rate: '20%' }, { range: '₹10 Lakhs+', rate: '30%' }] },
  ],
  deductions: [
    { section: '80C', description: 'Investments in PPF, EPF, life insurance premiums, etc.', limit: 'Up to ₹1.5 Lakhs' },
    { section: '80D', description: 'Medical insurance premiums.', limit: 'Varies by age' },
    { section: '24', description: 'Interest on home loan.', limit: 'Up to ₹2 Lakhs' },
  ],
  taxRegimes: [
    { regime: 'Old Regime', features: 'Allows various deductions and exemptions', pros: 'Potentially lower tax liability for those with many deductions', cons: 'Complex, requires detailed planning' },
    { regime: 'New Regime', features: 'Lower tax rates but fewer deductions', pros: 'Simpler, no need to track investments', cons: 'May result in higher tax for some individuals' },
  ],
};

const articles = [
  { id: 'understanding-mutual-funds', title: 'Understanding Mutual Funds', description: 'A beginner\'s guide to mutual funds and how they work.', imageUrl: 'https://via.placeholder.com/300x200.png?text=Mutual+Funds', content: `
# Understanding Mutual Funds
Mutual funds are an investment vehicle that pools money from many investors to invest in securities like stocks, bonds, money market instruments, and other assets.

## The Basics
- **Fund Manager:** A professional manages the fund's portfolio.
- **Diversification:** Spreading investments across various assets reduces risk.
- **Units:** Investors buy units of the fund, and the value of these units is called Net Asset Value (NAV).

This guide helps you get started on your investment journey.
`},
  { id: 'the-power-of-compounding', title: 'The Power of Compounding', description: 'Learn how your money can grow exponentially over time.', imageUrl: 'https://via.placeholder.com/300x200.png?text=Compounding', content: `
# The Power of Compounding
Compounding is the process where the returns earned on an investment are reinvested to earn more returns. This creates a snowball effect, where your money grows at an accelerating rate.

## Key Takeaways
- **Start Early:** The longer your money has to compound, the more significant the returns.
- **Consistency:** Regular investments, even small ones, can lead to substantial wealth over time.

Think of it as earning interest on your interest. It's a fundamental concept for long-term wealth creation.
`},
];

// Helper function for calculations
const calculateSalaryBreakdown = (grossSalary, allowances, deductions) => {
  const totalAllowances = Object.values(allowances).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  const totalDeductions = Object.values(deductions).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  
  const taxableIncome = grossSalary - totalDeductions;
  
  // Example simplistic tax calculation (not real-world)
  let incomeTax = 0;
  if (taxableIncome > 1000000) {
    incomeTax = (taxableIncome - 1000000) * 0.30 + 50000 + 12500;
  } else if (taxableIncome > 500000) {
    incomeTax = (taxableIncome - 500000) * 0.20 + 12500;
  } else if (taxableIncome > 250000) {
    incomeTax = (taxableIncome - 250000) * 0.05;
  }

  const netSalary = grossSalary - totalDeductions - incomeTax;

  return {
    grossSalary,
    totalDeductions: totalDeductions + incomeTax,
    taxableIncome,
    netSalary,
    breakdownData: [
      { name: 'Take-home Pay', value: netSalary, color: '#4CAF50' },
      { name: 'Deductions & Taxes', value: totalDeductions + incomeTax, color: '#F44336' },
    ],
  };
};

// Navbar Component
function Navbar() {
  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">Salaryfy.io</Link>
        <div className="navbar-links">
          <Link to="/salary" className="nav-link">Salary</Link>
          <Link to="/taxes" className="nav-link">Taxes</Link>
          <Link to="/education" className="nav-link">Education</Link>
        </div>
      </div>
    </nav>
  );
}

// Footer Component
function Footer() {
  return (
    <footer className="footer">
      <p>&copy; 2025 Salaryfy.io. All rights reserved.</p>
    </footer>
  );
}

// Hero Component
function Hero() {
  return (
    <section className="hero-section">
      <div className="container">
        <h1 className="hero-title">Welcome to Salaryfy.io</h1>
        <p className="hero-subtitle">Empowering you with financial awareness and literacy.</p>
        <Link to="/salary" className="hero-button">
          Explore Salary Breakdown
        </Link>
      </div>
    </section>
  );
}

// SalaryCalculator Component with detailed functionality
function SalaryCalculator() {
  const [inputs, setInputs] = useState({
    grossSalary: '',
    hra: '',
    da: '',
    lta: '',
    epf: '',
    pt: '',
  });

  const [breakdown, setBreakdown] = useState(null);

  useEffect(() => {
    // Recalculate on every input change
    if (inputs.grossSalary) {
      const gross = parseFloat(inputs.grossSalary);
      if (!isNaN(gross)) {
        const allowances = { hra: inputs.hra, da: inputs.da, lta: inputs.lta };
        const deductions = { epf: inputs.epf, pt: inputs.pt };
        const result = calculateSalaryBreakdown(gross, allowances, deductions);
        setBreakdown(result);
      }
    } else {
      setBreakdown(null);
    }
  }, [inputs]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="card calculator-card">
      <h2 className="card-title">Salary Breakdown Calculator</h2>
      <div className="form-group">
        <label className="form-label">Gross Annual Salary (₹)</label>
        <input type="number" name="grossSalary" value={inputs.grossSalary} onChange={handleChange} className="form-input" placeholder="Enter gross annual salary" />
      </div>

      <div className="form-section">
        <h3>Optional Allowances</h3>
        <div className="form-group-inline">
          <label className="form-label">HRA (₹)</label>
          <input type="number" name="hra" value={inputs.hra} onChange={handleChange} className="form-input" placeholder="HRA" />
        </div>
        <div className="form-group-inline">
          <label className="form-label">DA (₹)</label>
          <input type="number" name="da" value={inputs.da} onChange={handleChange} className="form-input" placeholder="DA" />
        </div>
        <div className="form-group-inline">
          <label className="form-label">LTA (₹)</label>
          <input type="number" name="lta" value={inputs.lta} onChange={handleChange} className="form-input" placeholder="LTA" />
        </div>
      </div>

      <div className="form-section">
        <h3>Deductions</h3>
        <div className="form-group-inline">
          <label className="form-label">EPF (₹)</label>
          <input type="number" name="epf" value={inputs.epf} onChange={handleChange} className="form-input" placeholder="EPF" />
        </div>
        <div className="form-group-inline">
          <label className="form-label">Professional Tax (₹)</label>
          <input type="number" name="pt" value={inputs.pt} onChange={handleChange} className="form-input" placeholder="Professional Tax" />
        </div>
      </div>
      
      {breakdown && (
        <div className="results-section">
          <div className="results-summary">
            <p><strong>Gross Salary:</strong> ₹{breakdown.grossSalary.toLocaleString()}</p>
            <p><strong>Total Deductions:</strong> ₹{breakdown.totalDeductions.toLocaleString()}</p>
            <p><strong>Taxable Income:</strong> ₹{breakdown.taxableIncome.toLocaleString()}</p>
            <p><strong>Net Salary (Take-home Pay):</strong> ₹{breakdown.netSalary.toLocaleString()}</p>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={breakdown.breakdownData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                  {breakdown.breakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

// TaxInfo Component with dynamic content and accordions
function TaxInfo() {
  const [openSection, setOpenSection] = useState(null);

  const toggleAccordion = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="container page-content">
      <h1 className="page-title">Tax Information & Planning</h1>
      <p className="page-subtitle">Learn about income tax slabs, common deductions, and tax regimes in India.</p>

      <div className="accordion-container">
        <div className="accordion-item">
          <button className="accordion-header" onClick={() => toggleAccordion('slabs')}>
            Tax Slabs
          </button>
          {openSection === 'slabs' && (
            <div className="accordion-content">
              {taxData.taxSlabs.map((slabType, index) => (
                <div key={index} className="tax-table">
                  <h3>{slabType.type}</h3>
                  <table>
                    <thead>
                      <tr><th>Income Range</th><th>Tax Rate</th></tr>
                    </thead>
                    <tbody>
                      {slabType.slabs.map((slab, slabIndex) => (
                        <tr key={slabIndex}><td>{slab.range}</td><td>{slab.rate}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="accordion-item">
          <button className="accordion-header" onClick={() => toggleAccordion('deductions')}>
            Deductions & Exemptions
          </button>
          {openSection === 'deductions' && (
            <div className="accordion-content">
              <ul className="list">
                {taxData.deductions.map((deduction, index) => (
                  <li key={index}><strong>{deduction.section}:</strong> {deduction.description} <em>(Limit: {deduction.limit})</em></li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="accordion-item">
          <button className="accordion-header" onClick={() => toggleAccordion('regimes')}>
            Old vs. New Tax Regimes
          </button>
          {openSection === 'regimes' && (
            <div className="accordion-content">
              <div className="tax-comparison-table">
                <table>
                  <thead>
                    <tr><th>Regime</th><th>Features</th><th>Pros</th><th>Cons</th></tr>
                  </thead>
                  <tbody>
                    {taxData.taxRegimes.map((regime, index) => (
                      <tr key={index}>
                        <td><strong>{regime.regime}</strong></td>
                        <td>{regime.features}</td>
                        <td>{regime.pros}</td>
                        <td>{regime.cons}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// FinancialEducation Component with article list and search/filter
function FinancialEducation() {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredArticles = articles.filter(article =>
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container page-content">
      <h1 className="page-title">Financial Education</h1>
      <p className="page-subtitle">Tips and resources to improve your financial literacy.</p>
      
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search for articles..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="education-grid">
        {filteredArticles.length > 0 ? (
          filteredArticles.map(article => (
            <Link to={`/education/${article.id}`} key={article.id} className="card article-card">
              <img src={article.imageUrl} alt={article.title} className="article-image" />
              <div className="article-content">
                <h2 className="card-title">{article.title}</h2>
                <p>{article.description}</p>
              </div>
            </Link>
          ))
        ) : (
          <p>No articles found. Try a different search.</p>
        )}
      </div>
    </div>
  );
}

// ArticleViewer Component to display full article
function ArticleViewer() {
  const { id } = useParams();
  const article = articles.find(a => a.id === id);

  if (!article) {
    return <div className="container page-content"><h1>Article not found.</h1></div>;
  }

  return (
    <div className="container page-content article-viewer">
      <Link to="/education" className="back-link">← Back to Articles</Link>
      <div className="card article-full-content">
        <ReactMarkdown>{article.content}</ReactMarkdown>
      </div>
    </div>
  );
}

// CompoundInterest Calculator
function CompoundInterest() {
  const [inputs, setInputs] = useState({ principal: 10000, annualContribution: 1000, rate: 8, years: 20 });
  const [chartData, setChartData] = useState([]);
  const [totalValue, setTotalValue] = useState(0);

  useEffect(() => {
    const data = [];
    let currentValue = parseFloat(inputs.principal);
    const annualContrib = parseFloat(inputs.annualContribution);
    const rate = parseFloat(inputs.rate) / 100;
    const years = parseFloat(inputs.years);

    if (isNaN(currentValue) || isNaN(annualContrib) || isNaN(rate) || isNaN(years)) return;

    for (let i = 0; i <= years; i++) {
      let invested = parseFloat(inputs.principal) + (annualContrib * i);
      let interestEarned = currentValue - invested;
      data.push({
        year: i,
        'Projected Value': Math.round(currentValue),
        'Total Investment': invested,
        'Interest Earned': Math.round(interestEarned)
      });
      currentValue = (currentValue + annualContrib) * (1 + rate);
    }
    setChartData(data);
    setTotalValue(Math.round(currentValue));
  }, [inputs]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="card calculator-card">
      <h2 className="card-title">Compound Interest Calculator</h2>
      <div className="form-group-inline">
        <label className="form-label">Initial Investment (₹)</label>
        <input type="number" name="principal" value={inputs.principal} onChange={handleChange} className="form-input" />
      </div>
      <div className="form-group-inline">
        <label className="form-label">Annual Contribution (₹)</label>
        <input type="number" name="annualContribution" value={inputs.annualContribution} onChange={handleChange} className="form-input" />
      </div>
      <div className="form-group-inline">
        <label className="form-label">Annual Interest Rate (%)</label>
        <input type="number" name="rate" value={inputs.rate} onChange={handleChange} className="form-input" />
      </div>
      <div className="form-group-inline">
        <label className="form-label">Investment Period (Years)</label>
        <input type="number" name="years" value={inputs.years} onChange={handleChange} className="form-input" />
      </div>

      {chartData.length > 0 && (
        <>
          <p className="result-text">Projected Value after {inputs.years} years: <strong>₹{totalValue.toLocaleString()}</strong></p>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `₹${value.toLocaleString()}`} />
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="Total Investment" stackId="a" fill="#3f51b5" />
                <Bar dataKey="Interest Earned" stackId="a" fill="#ffc107" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

// SIP Calculator
function SIPCalculator() {
  const [inputs, setInputs] = useState({ monthlySIP: 5000, expectedReturn: 12, years: 10 });
  const [results, setResults] = useState({ investedAmount: 0, totalReturn: 0, maturityValue: 0 });

  useEffect(() => {
    const { monthlySIP, expectedReturn, years } = inputs;
    const monthlyRate = (parseFloat(expectedReturn) / 100) / 12;
    const months = parseFloat(years) * 12;

    if (isNaN(monthlySIP) || isNaN(expectedReturn) || isNaN(years)) return;

    let maturityValue = monthlySIP * (((1 + monthlyRate) ** months - 1) / monthlyRate) * (1 + monthlyRate);
    let investedAmount = monthlySIP * months;
    let totalReturn = maturityValue - investedAmount;

    setResults({
      investedAmount: Math.round(investedAmount),
      totalReturn: Math.round(totalReturn),
      maturityValue: Math.round(maturityValue)
    });
  }, [inputs]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="card calculator-card">
      <h2 className="card-title">SIP Calculator</h2>
      <div className="form-group-inline">
        <label className="form-label">Monthly SIP Amount (₹)</label>
        <input type="number" name="monthlySIP" value={inputs.monthlySIP} onChange={handleChange} className="form-input" />
      </div>
      <div className="form-group-inline">
        <label className="form-label">Expected Annual Return (%)</label>
        <input type="number" name="expectedReturn" value={inputs.expectedReturn} onChange={handleChange} className="form-input" />
      </div>
      <div className="form-group-inline">
        <label className="form-label">Investment Period (Years)</label>
        <input type="number" name="years" value={inputs.years} onChange={handleChange} className="form-input" />
      </div>

      <div className="results-section">
        <p><strong>Total Invested Amount:</strong> ₹{results.investedAmount.toLocaleString()}</p>
        <p><strong>Total Return:</strong> ₹{results.totalReturn.toLocaleString()}</p>
        <p className="result-text"><strong>Maturity Value:</strong> ₹{results.maturityValue.toLocaleString()}</p>
      </div>
    </div>
  );
}

// Home Page Component
function Home() {
  return (
    <div>
      <Hero />
      <section className="container section">
        <h2 className="section-title">Our Mission</h2>
        <p className="section-text">
          Salaryfy.io is dedicated to helping individuals understand their salary, taxes, and financial planning through clear, transparent resources.
        </p>
      </section>
      <section className="container section">
        <h2 className="section-title">Essential Financial Tools</h2>
        <div className="tool-grid">
          <CompoundInterest />
          <SIPCalculator />
        </div>
      </section>
    </div>
  );
}

// Salary Page Component
function Salary() {
  return (
    <div className="container page-content">
      <h1 className="page-title">Salary Breakdown</h1>
      <p className="page-subtitle">
        Understand the components of your salary, including gross pay, deductions, and net pay.
      </p>
      <SalaryCalculator />
    </div>
  );
}

// App Component with all routes
function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/salary" element={<Salary />} />
            <Route path="/taxes" element={<TaxInfo />} />
            <Route path="/education" element={<FinancialEducation />} />
            <Route path="/education/:id" element={<ArticleViewer />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;