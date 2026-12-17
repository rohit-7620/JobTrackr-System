const UpcomingInterviews = ({ interviews }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (interviews.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">No upcoming interviews in the next 7 days.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="divide-y divide-gray-200">
        {interviews.map((interview) => (
          <div key={interview._id} className="p-4 hover:bg-gray-50 transition">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900">
                  {interview.role}
                </h3>
                <p className="text-gray-600">{interview.company}</p>
                <p className="text-sm text-indigo-600 mt-1">
                  📅 {formatDate(interview.interviewDate)}
                </p>
                {interview.location && (
                  <p className="text-sm text-gray-500 mt-1">
                    📍 {interview.location}
                  </p>
                )}
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Interview
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingInterviews;
