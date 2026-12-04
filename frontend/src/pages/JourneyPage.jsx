import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Icon from '../components/common/Icon';
import { knowledgeApi } from '../services/api';

const defaultInvestmentStages = [
  ['Unexpected contact', 'An unknown person starts a conversation through a messaging platform.', 'Unsolicited financial advice', '31'],
  ['Investment offered', 'An exclusive or time-sensitive trading opportunity is presented.', 'Pressure and guaranteed returns', '28'],
  ['Initial profits shown', 'A dashboard or small payout appears to demonstrate success.', 'Returns may only exist on-screen', '22'],
  ['More funds encouraged', 'The target is asked to increase their investment to unlock gains.', 'Escalating deposit requests', '25'],
  ['Withdrawal blocked', 'Access to funds is delayed unless another fee or tax is paid.', 'Payment required to release funds', '19'],
  ['Contact stops', 'Messages are ignored or the account disappears after payment.', 'Sudden loss of communication', '17'],
];

const defaultBlackmailStages = [
  ['Unexpected contact', 'An online contact or video call begins without prior context.', 'Unfamiliar account or request', '18'],
  ['Recording alleged', 'The contact claims a recording or screenshot was captured.', 'Unverified claims used as pressure', '16'],
  ['Exposure threatened', 'The target is threatened with distribution to contacts.', 'Urgency and reputational fear', '15'],
  ['Money demanded', 'Payment is requested in exchange for deleting the alleged material.', 'Payment does not ensure threats stop', '14'],
  ['Threats continue', 'Further demands may follow even after a payment is made.', 'Repeated or escalating demands', '11'],
];

const sampleQuotes = [
  '“The dashboard showed a small profit after my first deposit, so I believed it was working.”',
  '“They said the withdrawal review required another payment before funds could be released.”',
  '“The contact stopped replying when I asked for official registration details.”',
];

export default function JourneyPage() {
  const navigate = useNavigate();
  const [journeyType, setJourneyType] = useState('investment');
  const [selectedStageIndex, setSelectedStageIndex] = useState(2);
  const [stagesData, setStagesData] = useState(defaultInvestmentStages);

  useEffect(() => {
    let isMounted = true;
    const cat = journeyType === 'investment' ? 'Investment Scam' : 'Sextortion or Online Blackmail';
    knowledgeApi
      .getJourney(cat)
      .then((res) => {
        if (isMounted && res.data.success && res.data.data.stages) {
          const formatted = res.data.data.stages.map((s) => [
            s.name,
            s.description,
            s.warningSign,
            s.reportsCount,
          ]);
          setStagesData(formatted);
        }
      })
      .catch(() => {
        setStagesData(journeyType === 'investment' ? defaultInvestmentStages : defaultBlackmailStages);
      });

    return () => {
      isMounted = false;
    };
  }, [journeyType]);

  const activeStages = stagesData.length > 0 ? stagesData : (journeyType === 'investment' ? defaultInvestmentStages : defaultBlackmailStages);
  const currentStage = activeStages[selectedStageIndex] || activeStages[0];

  return (
    <>
      <PageHeader
        eyebrow="Signature analysis"
        title="Fraud journey mapping"
        description="Explore how reported incidents unfold, stage by stage."
        actions={
          <div className="segmented">
            <button
              className={journeyType === 'investment' ? 'active' : ''}
              onClick={() => {
                setJourneyType('investment');
                setSelectedStageIndex(2);
              }}
              type="button"
            >
              Investment scam
            </button>
            <button
              className={journeyType === 'sextortion' ? 'active' : ''}
              onClick={() => {
                setJourneyType('sextortion');
                setSelectedStageIndex(1);
              }}
              type="button"
            >
              Online blackmail
            </button>
          </div>
        }
      />

      <div className="journey-disclaimer">
        <Icon name="info" />
        <p>
          Incidents can follow different sequences. This map groups similar user-reported attributes and does not verify allegations or prove wrongdoing.
        </p>
      </div>

      {/* Main Journey Timeline Panel */}
      <section className="journey-panel">
        <div className="journey-title">
          <span className="tag cyan">
            {journeyType === 'investment' ? 'Investment Scam' : 'Sextortion / Online Blackmail'}
          </span>
          <h2>
            {journeyType === 'investment'
              ? 'From first contact to blocked withdrawal'
              : 'From unexpected contact to repeated threats'}
          </h2>
          <p>Based on fictional sample reports with similar stages</p>
        </div>

        <div className="timeline">
          {activeStages.map((stage, i) => (
            <button
              className={selectedStageIndex === i ? 'selected' : ''}
              key={stage[0]}
              onClick={() => setSelectedStageIndex(i)}
              type="button"
            >
              <span className="timeline-number">{i + 1}</span>
              <div className="timeline-card">
                <span>Stage {i + 1}</span>
                <h3>{stage[0]}</h3>
                <p>{stage[1]}</p>
                <div>
                  <Icon name="alert" size={15} />
                  <span>
                    <small>Common warning sign</small>
                    <strong>{stage[2]}</strong>
                  </span>
                </div>
                <footer>
                  <span>
                    <Icon name="file" size={14} /> {stage[3]} sample reports
                  </span>
                  <b>
                    View experiences <Icon name="chevron" size={13} />
                  </b>
                </footer>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Selected Stage Real Experience Cards */}
      <section className="stage-examples panel">
        <div className="panel-head">
          <div>
            <h2>Reported experiences: {currentStage[0]}</h2>
            <p>{currentStage[3]} fictional examples contain this stage</p>
          </div>
          <button type="button">
            Selected stage <Icon name="chevron" size={14} />
          </button>
        </div>

        <div className="example-grid">
          {['FL-240184', 'FL-240163', 'FL-240109'].map((id, index) => (
            <button key={id} onClick={() => navigate('/matches')} type="button">
              <span>{id}</span>
              <p>{sampleQuotes[index]}</p>
              <b>
                Read privacy-screened summary <Icon name="arrow" size={14} />
              </b>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

