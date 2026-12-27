// /DaSpCoRate/frontend/src/pages/ImpressumPage.jsx
import React from 'react';
import { Helmet } from 'react-helmet-async'; 

function ImpressumPage() {
  return (
    <>
      <Helmet>
        <title>Impressum - DanSCoR</title>
        <meta name="description" content="Impressum der DaSpCoRate (DanSCoR) App" />
      </Helmet>
      <div className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">Impressum</h1>
          <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Angaben gemäß § 5 DDG</h2>
              <p>
                Bernhard Wallenfels<br />
                Wulfsiepen 17<br />
                44267 Dortmund<br />
                Deutschland
              </p>
            </div>
            
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Kontakt</h2>
              <p>
                Telefon:{' '}
                <a href="tel:+491621762323" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  0162 1762323
                </a>
                <br />
                E-Mail:{' '}
                <a href="mailto:daspcorate@gmail.com" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  daspcorate@gmail.com
                </a>
              </p>
            </div>
            
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
              <p>
                Bernhard Wallenfels<br />
                Wulfsiepen 17<br />
                44267 Dortmund
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ImpressumPage;