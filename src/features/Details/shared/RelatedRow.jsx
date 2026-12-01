import React from "react";
import { useNavigate } from "react-router-dom";
import Grid from "../../../components/grid";
import { getRecommendations } from "../../../api";
import { useSectionData } from "../../../hooks/useSectionData";

const RelatedRow = ({ mediaType, id }) => {
  const navigate = useNavigate();
  const { data, loading, error } = useSectionData(
    (page) => getRecommendations(mediaType, id, { page }),
    [mediaType, id]
  );

  if (!loading && (error || data.length === 0)) return null;

  return (
    <section className="watch-related">
      <h2 className="watch-section-title">More like this</h2>
      <Grid
        title="More like this"
        data={data}
        loading={loading}
        mediaType={mediaType}
        showViewAll={false}
        showPagination={false}
        onItemClick={(item) => navigate(`/${item.mediaType || mediaType}/${item.id}`)}
      />
    </section>
  );
};

export default RelatedRow;
