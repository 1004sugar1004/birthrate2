import React, { useState, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toPng } from 'html-to-image';

const FERTILITY_DATA = {
  1970: 4.53, 1971: 4.54, 1972: 4.12, 1973: 3.94, 1974: 3.65, 1975: 3.43, 1976: 3.04, 1977: 2.99, 1978: 2.65, 1979: 2.9, 1980: 2.83, 1981: 2.59, 1982: 2.4, 1983: 2.08, 1984: 1.76, 1985: 1.67, 1986: 1.59, 1987: 1.54, 1988: 1.56, 1989: 1.57, 1990: 1.59, 1991: 1.73, 1992: 1.78, 1993: 1.67, 1994: 1.67, 1995: 1.65, 1996: 1.58, 1997: 1.54, 1998: 1.48, 1999: 1.43, 2000: 1.47, 2001: 1.3, 2002: 1.17, 2003: 1.18, 2004: 1.15, 2005: 1.08, 2006: 1.12, 2007: 1.25, 2008: 1.19, 2009: 1.15, 2010: 1.23, 2011: 1.24, 2012: 1.3, 2013: 1.19, 2014: 1.21, 2015: 1.24, 2016: 1.17, 2017: 1.05, 2018: 0.98, 2019: 0.92, 2020: 0.84, 2021: 0.81, 2022: 0.78, 2023: 0.72
};

const App = () => {
  const [selectedData, setSelectedData] = useState([]);
  const [yearInput, setYearInput] = useState('');
  const [error, setError] = useState('');
  const chartRef = useRef(null);

  const handleAddYear = () => {
    setError('');
    const year = parseInt(yearInput, 10);
    if (!year || year < 1970 || year > 2023) {
      setError('1970년에서 2023년 사이의 유효한 연도를 입력하세요.');
      return;
    }
    if (selectedData.some(d => d.year === year)) {
      setError('이미 선택된 연도입니다.');
      return;
    }
    const newDataPoint = { year, rate: FERTILITY_DATA[year] };
    setSelectedData([...selectedData, newDataPoint].sort((a, b) => a.year - b.year));
    setYearInput('');
  };
  
  const handleDeleteYear = (yearToDelete) => {
    setSelectedData(currentData => currentData.filter(d => d.year !== yearToDelete));
  };

  const handleClearData = () => {
    setSelectedData([]);
    setError('');
  };

  const handleSaveChart = useCallback(() => {
    if (chartRef.current === null) {
      return;
    }
    toPng(chartRef.current, { cacheBust: true, backgroundColor: 'white' })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'fertility-rate-chart.png';
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('oops, something went wrong!', err);
      });
  }, [chartRef]);

  return (
    <div className="min-h-screen bg-[#f0f4f8] p-4 sm:p-8 flex flex-col items-center">
      <header className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#007bff]">대한민국 합계출산율 변화 탐색기</h1>
        <p className="text-md text-gray-600 mt-2">연도를 선택하여 출산율 변화를 시각화해보세요</p>
      </header>
      
      <main className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-md flex flex-col space-y-4">
          <h2 className="text-xl font-bold text-gray-800">연도 선택</h2>
          <input
            type="number"
            value={yearInput}
            onChange={(e) => setYearInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddYear()}
            placeholder="예: 1983"
            className="bg-white border border-gray-300 p-2 rounded-md w-full focus:ring-2 focus:ring-blue-500 outline-none"
            aria-label="연도 입력"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex space-x-2">
            <button
              onClick={handleAddYear}
              className="flex-1 bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
              aria-label="연도 추가"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span>추가</span>
            </button>
            <button
              onClick={handleClearData}
              className="bg-red-500 text-white p-2 rounded-md hover:bg-red-600 transition-colors flex items-center justify-center"
              aria-label="전체 데이터 삭제"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-gray-500">1970-2023년 사이 연도를 입력하세요</p>
        </div>

        <div className="md:col-span-3 bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-xl font-bold text-gray-800 mb-4">선택된 데이터</h2>
          <div className="overflow-auto max-h-96">
            {selectedData.length > 0 ? (
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                  <tr>
                    <th scope="col" className="py-3 px-6">연도</th>
                    <th scope="col" className="py-3 px-6">합계출산율</th>
                    <th scope="col" className="py-3 px-6"><span className="sr-only">삭제</span></th>
                  </tr>
                </thead>
                <tbody>
                  {selectedData.map(({ year, rate }) => (
                    <tr key={year} className="bg-white border-b">
                      <td className="py-4 px-6 font-medium text-gray-900">{year}</td>
                      <td className="py-4 px-6">{rate.toFixed(2)}명</td>
                      <td className="py-4 px-6 text-right">
                        <button onClick={() => handleDeleteYear(year)} className="text-red-500 hover:text-red-700" aria-label={`${year}년 데이터 삭제`}>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500 text-center py-4">데이터가 없습니다. 연도를 추가해주세요.</p>
            )}
          </div>
        </div>

        <div className="md:col-span-7 bg-white p-6 rounded-xl shadow-md" ref={chartRef}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">합계출산율 변화</h2>
            <button onClick={handleSaveChart} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex items-center space-x-2" aria-label="차트 저장">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                 <path d="M10 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM3 5a1 1 0 00-1 1v12a1 1 0 001 1h14a1 1 0 001-1V6a1 1 0 00-1-1h-3a1 1 0 01-1-1V3a1 1 0 00-1-1H7a1 1 0 00-1 1v1a1 1 0 01-1 1H3zM10 16a4 4 0 100-8 4 4 0 000 8z" />
                 <path d="M12 12a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>저장</span>
            </button>
          </div>
          <div style={{ width: '100%', height: 400 }}>
             <ResponsiveContainer>
              {selectedData.length > 0 ? (
                <LineChart data={selectedData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']} tickCount={Math.min(selectedData.length, 10)} />
                  <YAxis domain={[0, 'dataMax + 0.5']} />
                  <Tooltip formatter={(value, name) => [`${typeof value === 'number' ? value.toFixed(2) : value}명`, '출산율']} />
                  <Line type="monotone" dataKey="rate" stroke="#007bff" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">표시할 데이터가 없습니다.</p>
                </div>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);