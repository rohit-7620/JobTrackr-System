const ApplicationCard = ({ application, onEdit, onDelete }) => {
  const statusColors = {
    Wishlist: 'bg-blue-100 text-blue-800',
    Applied: 'bg-yellow-100 text-yellow-800',
    Interview: 'bg-purple-100 text-purple-800',
    Offer: 'bg-green-100 text-green-800',
    Rejected: 'bg-red-100 text-red-800',
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-1">
            {application.role}
          </h3>
          <p className="text-gray-600 font-medium">{application.company}</p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
            statusColors[application.status]
          }`}
        >
          {application.status}
        </span>
      </div>

      {application.location && (
        <p className="text-sm text-gray-500 mb-2">📍 {application.location}</p>
      )}

      {application.salary && (
        <p className="text-sm text-gray-500 mb-2">💰 {application.salary}</p>
      )}

      <div className="border-t pt-3 mt-3">
        <div className="text-xs text-gray-500 space-y-1">
          {application.appliedDate && (
            <p>Applied: {formatDate(application.appliedDate)}</p>
          )}
          {application.interviewDate && (
            <p>Interview: {formatDate(application.interviewDate)}</p>
          )}
        </div>
      </div>

      {application.notes && (
        <div className="mt-3">
          <p className="text-sm text-gray-600 line-clamp-2">{application.notes}</p>
        </div>
      )}

      {application.jobLink && (
        <div className="mt-3">
          <a
            href={application.jobLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-indigo-600 hover:text-indigo-800"
          >
            View Job Posting →
          </a>
        </div>
      )}

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => onEdit(application)}
          className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition text-sm"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(application._id)}
          className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition text-sm"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default ApplicationCard;
